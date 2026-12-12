import logging

from django.conf import settings
from django.contrib.auth import authenticate, login, logout
from django.db import IntegrityError
from django.http import JsonResponse
from django.middleware.csrf import get_token
from django.views.decorators.csrf import ensure_csrf_cookie
from rest_framework import status
from rest_framework.authentication import SessionAuthentication
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import User
from .serializers import LoginSerializer, RegisterSerializer, UserSerializer

logger = logging.getLogger("accounts.auth")


def _enforce_csrf(request) -> None:
    """Public auth views are anonymous, so SessionAuthentication will not do it."""
    try:
        SessionAuthentication().enforce_csrf(request)
    except PermissionDenied as exc:
        logger.warning(
            "csrf rejected: %s secure=%s host=%r origin=%r referer=%r",
            exc.detail,
            request.is_secure(),
            request.get_host(),
            request.META.get("HTTP_ORIGIN"),
            request.META.get("HTTP_REFERER"),
        )
        raise


@ensure_csrf_cookie
def csrf_view(request):
    """Seed the BFF's CSRF cookie before login or signup."""
    return JsonResponse({"csrf_token": get_token(request)})


class RegisterView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]

    def post(self, request):
        _enforce_csrf(request)
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        email = serializer.validated_data["email"]
        if User.objects.filter(email=email).exists():
            return Response(
                {"detail": "email_taken"}, status=status.HTTP_409_CONFLICT
            )
        try:
            user = serializer.save()
        except IntegrityError:
            return Response(
                {"detail": "email_taken"}, status=status.HTTP_409_CONFLICT
            )

        login(request._request, user)
        request._request.session.set_expiry(settings.SESSION_COOKIE_AGE)
        return Response(
            UserSerializer(user).data, status=status.HTTP_201_CREATED
        )


class LoginView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]

    def post(self, request):
        _enforce_csrf(request)
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        user = authenticate(
            request=request._request,
            username=serializer.validated_data["email"],
            password=serializer.validated_data["password"],
        )
        if user is None or not user.is_active:
            return Response(
                {"detail": "invalid_credentials"},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        login(request._request, user)
        ttl = (
            settings.REMEMBER_SESSION_AGE
            if serializer.validated_data["remember"]
            else settings.SESSION_COOKIE_AGE
        )
        request._request.session.set_expiry(ttl)
        return Response(UserSerializer(user).data)


class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(UserSerializer(request.user).data)


class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        logout(request._request)
        return Response(status=status.HTTP_204_NO_CONTENT)
