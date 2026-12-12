from rest_framework.authentication import SessionAuthentication


class SessionAuthentication401(SessionAuthentication):
    """Session auth that reports an unauthenticated request as 401, not 403."""

    def authenticate_header(self, request):
        return "Session"
