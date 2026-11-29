from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Response, status
from fastapi.security import HTTPAuthorizationCredentials
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.api.dependencies import CurrentUser, bearer_scheme, get_current_user
from app.core.config import get_settings
from app.core.tokens import InvalidToken, create_access_token, decode_access_token
from app.db.session import get_db
from app.models.revoked_token import RevokedToken
from app.models.user import User
from app.schemas.auth import (
    AuthResponse,
    LoginRequest,
    LogoutRequest,
    RefreshRequest,
    RegisterRequest,
    UserResponse,
)
from app.services.refresh_tokens import (
    InvalidRefreshToken,
    create_refresh_token,
    revoke_refresh_family,
    rotate_refresh_token,
)
from app.services.users import (
    EmailTaken,
    InvalidCredentials,
    authenticate_user,
    get_user_by_id,
    register_user,
)

router = APIRouter()
settings = get_settings()


def _auth_response(
    db: Session, user: User, refresh_ttl_seconds: int
) -> AuthResponse:
    token, expires_in = create_access_token(user, settings.access_token_ttl)
    refresh_token, refresh_expires_in = create_refresh_token(
        db, user, refresh_ttl_seconds
    )
    return AuthResponse(
        access_token=token,
        refresh_token=refresh_token,
        expires_in=expires_in,
        refresh_expires_in=refresh_expires_in,
        user=UserResponse.model_validate(user),
    )


@router.post(
    "/register",
    response_model=AuthResponse,
    status_code=status.HTTP_201_CREATED,
)
def register(payload: RegisterRequest, db: Session = Depends(get_db)) -> AuthResponse:
    try:
        user = register_user(
            db,
            email=str(payload.email),
            full_name=payload.full_name,
            password=payload.password,
        )
    except EmailTaken as exc:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="email_taken",
        ) from exc
    return _auth_response(db, user, settings.refresh_token_ttl)


@router.post("/login", response_model=AuthResponse)
def login(payload: LoginRequest, db: Session = Depends(get_db)) -> AuthResponse:
    try:
        user = authenticate_user(
            db,
            email=str(payload.email),
            password=payload.password,
        )
    except InvalidCredentials as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="invalid_credentials",
        ) from exc
    refresh_ttl = (
        settings.remember_token_ttl
        if payload.remember
        else settings.refresh_token_ttl
    )
    return _auth_response(db, user, refresh_ttl)


@router.post("/refresh", response_model=AuthResponse)
def refresh(
    payload: RefreshRequest, db: Session = Depends(get_db)
) -> AuthResponse:
    try:
        user, refresh_token, refresh_expires_in = rotate_refresh_token(
            db,
            payload.refresh_token,
            payload.access_token,
        )
    except InvalidRefreshToken as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="invalid_token",
        ) from exc

    access_token, expires_in = create_access_token(
        user, settings.access_token_ttl
    )
    return AuthResponse(
        access_token=access_token,
        refresh_token=refresh_token,
        expires_in=expires_in,
        refresh_expires_in=refresh_expires_in,
        user=UserResponse.model_validate(user),
    )


@router.get("/me", response_model=UserResponse)
def me(current: CurrentUser = Depends(get_current_user)) -> UserResponse:
    return UserResponse.model_validate(current.user)


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(
    payload: LogoutRequest | None = None,
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: Session = Depends(get_db),
) -> Response:
    has_valid_access = False
    if credentials is not None and credentials.scheme.lower() == "bearer":
        try:
            claims = decode_access_token(credentials.credentials)
        except InvalidToken:
            claims = None

        if claims is not None:
            user = get_user_by_id(db, claims.sub)
            if (
                user is not None
                and user.is_active
                and db.get(RevokedToken, claims.jti) is None
            ):
                has_valid_access = True
                db.add(
                    RevokedToken(
                        jti=claims.jti,
                        user_id=user.id,
                        expires_at=datetime.fromtimestamp(
                            claims.exp, tz=timezone.utc
                        ),
                    )
                )

    has_refresh_token = (
        revoke_refresh_family(db, payload.refresh_token)
        if payload is not None and payload.refresh_token
        else False
    )
    if not has_valid_access and not has_refresh_token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="invalid_token",
            headers={"WWW-Authenticate": "Bearer"},
        )

    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        if has_refresh_token and payload is not None and payload.refresh_token:
            revoke_refresh_family(db, payload.refresh_token)
            db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)