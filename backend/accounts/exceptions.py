from rest_framework.views import exception_handler


def api_exception_handler(exc, context):
    """Keep authentication failures on the prototype's `invalid_token` detail."""
    response = exception_handler(exc, context)
    if response is not None and response.status_code == 401:
        response.data = {"detail": "invalid_token"}
    return response
