import hashlib
import secrets
from datetime import datetime, timedelta, timezone
from uuid import UUID, uuid4

from sqlalchemy import select, update
from sqlalchemy.orm import Session

from app.core.tokens import InvalidToken, TokenClaims, decode_access_token
from app.models.refresh_token import RefreshToken
from app.models.revoked_token import RevokedToken
from app.models.user import User


class InvalidRefreshToken(Exception):
    pass


def _token_hash(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def create_refresh_token(
    db: Session, user: User, ttl_seconds: int
) -> tuple[str, int]:
    token = secrets.token_urlsafe(32)
    now = datetime.now(timezone.utc)
    expires_at = now + timedelta(seconds=ttl_seconds)
    db.add(
        RefreshToken(
            token_hash=_token_hash(token),
            family_id=uuid4(),
            user_id=user.id,
            expires_at=expires_at,
        )
    )
    db.commit()
    return token, ttl_seconds


def rotate_refresh_token(
    db: Session,
    token: str,
    access_token: str | None,
) -> tuple[User, str, int]:
    row = db.scalar(
        select(RefreshToken)
        .where(RefreshToken.token_hash == _token_hash(token))
        .with_for_update()
    )
    if row is None:
        raise InvalidRefreshToken

    now = datetime.now(timezone.utc)
    if row.consumed_at is not None or row.revoked_at is not None:
        _revoke_family(db, row.family_id, now)
        db.commit()
        raise InvalidRefreshToken
    if row.expires_at <= now:
        row.revoked_at = now
        db.commit()
        raise InvalidRefreshToken

    user = db.get(User, row.user_id)
    if user is None or not user.is_active:
        _revoke_family(db, row.family_id, now)
        db.commit()
        raise InvalidRefreshToken

    previous_claims: TokenClaims | None = None
    if access_token:
        try:
            claims = decode_access_token(access_token)
        except InvalidToken:
            pass
        else:
            if claims.sub == user.id:
                previous_claims = claims

    row.consumed_at = now
    remaining = max(1, int((row.expires_at - now).total_seconds()))
    next_token = secrets.token_urlsafe(32)
    db.add(
        RefreshToken(
            token_hash=_token_hash(next_token),
            family_id=row.family_id,
            user_id=user.id,
            expires_at=row.expires_at,
        )
    )
    if (
        previous_claims is not None
        and db.get(RevokedToken, previous_claims.jti) is None
    ):
        db.add(
            RevokedToken(
                jti=previous_claims.jti,
                user_id=user.id,
                expires_at=datetime.fromtimestamp(
                    previous_claims.exp, tz=timezone.utc
                ),
            )
        )
    db.commit()
    return user, next_token, remaining


def revoke_refresh_family(db: Session, token: str) -> bool:
    row = db.get(RefreshToken, _token_hash(token))
    if row is None:
        return False
    _revoke_family(db, row.family_id, datetime.now(timezone.utc))
    return True


def _revoke_family(
    db: Session, family_id: UUID, revoked_at: datetime
) -> None:
    db.execute(
        update(RefreshToken)
        .where(
            RefreshToken.family_id == family_id,
            RefreshToken.revoked_at.is_(None),
        )
        .values(revoked_at=revoked_at)
    )
