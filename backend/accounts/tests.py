from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIClient

User = get_user_model()


class AuthTests(TestCase):
    def setUp(self):
        self.client = APIClient()

    def register(self, **overrides):
        data = {
            "full_name": "Test User",
            "email": "Test@Example.com",
            "password": "Password@12",
        }
        data.update(overrides)
        return self.client.post("/api/auth/register", data, format="json")

    def login(self, **overrides):
        data = {"email": "test@example.com", "password": "Password@12"}
        data.update(overrides)
        return self.client.post("/api/auth/login", data, format="json")

    def make_user(self, **overrides):
        data = {
            "email": "test@example.com",
            "full_name": "Test User",
            "password": "Password@12",
        }
        data.update(overrides)
        return User.objects.create_user(**data)

    def test_register_persists_lowercased_user_with_argon2_hash(self):
        response = self.register()

        assert response.status_code == 201
        body = response.json()
        assert body["email"] == "test@example.com"
        assert body["full_name"] == "Test User"
        assert body["id"]
        assert body["created_at"]
        assert "password" not in body

        user = User.objects.get(email="test@example.com")
        assert user.password.startswith("argon2")
        assert user.check_password("Password@12")

    def test_register_starts_a_session(self):
        response = self.register()

        assert response.status_code == 201
        assert response.cookies["sessionid"].value
        assert response.cookies["sessionid"]["httponly"] is True
        assert response.cookies["sessionid"]["max-age"] == 604800

    def test_duplicate_email_is_case_insensitive(self):
        assert self.register().status_code == 201

        response = self.register(email="test@example.com")

        assert response.status_code == 409
        assert response.json() == {"detail": "email_taken"}

    def test_short_password_is_rejected(self):
        response = self.register(password="short")

        assert response.status_code == 400

    def test_blank_full_name_is_rejected(self):
        response = self.register(full_name="   ")

        assert response.status_code == 400

    def test_health_reports_ok(self):
        response = self.client.get("/api/health")

        assert response.status_code == 200
        assert response.json() == {"status": "ok"}

    def test_login_returns_the_registered_user(self):
        self.make_user()

        response = self.login(email="TEST@example.com")

        assert response.status_code == 200
        body = response.json()
        assert body["email"] == "test@example.com"
        assert body["full_name"] == "Test User"
        assert "password" not in body

    def test_login_rejects_wrong_password_and_unknown_email(self):
        self.make_user()

        wrong_password = self.login(password="WrongPassword@12")
        unknown_email = self.login(email="nobody@example.com")

        for response in (wrong_password, unknown_email):
            assert response.status_code == 401
            assert response.json() == {"detail": "invalid_credentials"}

    def test_login_rejects_inactive_user(self):
        self.make_user(is_active=False)

        response = self.login()

        assert response.status_code == 401
        assert response.json() == {"detail": "invalid_credentials"}

    def test_login_default_lifetime_is_seven_days(self):
        self.make_user()

        response = self.login()

        assert response.cookies["sessionid"]["max-age"] == 604800

    def test_remember_me_lifetime_is_thirty_days(self):
        self.make_user()

        response = self.login(remember=True)

        assert response.cookies["sessionid"]["max-age"] == 2592000

    def test_me_returns_the_current_user(self):
        user = self.make_user()
        self.client.force_login(user)

        response = self.client.get("/api/auth/me")

        assert response.status_code == 200
        assert response.json()["email"] == "test@example.com"

    def test_me_rejects_missing_session(self):
        response = self.client.get("/api/auth/me")

        assert response.status_code == 401
        assert response.json() == {"detail": "invalid_token"}

    def test_me_rejects_inactive_user(self):
        user = self.make_user()
        self.client.force_login(user)
        user.is_active = False
        user.save(update_fields=["is_active"])

        response = self.client.get("/api/auth/me")

        assert response.status_code == 401

    def test_me_rejects_deleted_user(self):
        user = self.make_user()
        self.client.force_login(user)
        user.delete()

        response = self.client.get("/api/auth/me")

        assert response.status_code == 401

    def test_logout_ends_the_session(self):
        user = self.make_user()
        self.client.force_login(user)

        response = self.client.post("/api/auth/logout")

        assert response.status_code == 204
        assert self.client.get("/api/auth/me").status_code == 401
        assert self.client.post("/api/auth/logout").status_code == 401

    def test_logout_requires_a_session(self):
        response = self.client.post("/api/auth/logout")

        assert response.status_code == 401
        assert response.json() == {"detail": "invalid_token"}


class CsrfTests(TestCase):
    def setUp(self):
        self.client = APIClient(enforce_csrf_checks=True)
        self.email = "csrf@example.com"

    def bootstrap(self) -> str:
        response = self.client.get("/api/auth/csrf")
        assert response.status_code == 200
        assert response.cookies["csrftoken"]["httponly"] is True
        return response.json()["csrf_token"]

    def test_csrf_bootstrap_sets_a_token(self):
        token = self.bootstrap()

        assert token
        assert self.client.cookies["csrftoken"].value

    def test_register_requires_csrf(self):
        response = self.client.post(
            "/api/auth/register",
            {
                "full_name": "CSRF User",
                "email": self.email,
                "password": "Password@12",
            },
            format="json",
        )

        assert response.status_code == 403

    def test_register_succeeds_with_csrf(self):
        token = self.bootstrap()

        response = self.client.post(
            "/api/auth/register",
            {
                "full_name": "CSRF User",
                "email": self.email,
                "password": "Password@12",
            },
            format="json",
            HTTP_X_CSRFTOKEN=token,
        )

        assert response.status_code == 201

    def test_register_accepts_the_api_origin_on_https(self):
        token = self.bootstrap()

        response = self.client.post(
            "/api/auth/register",
            {
                "full_name": "CSRF User",
                "email": self.email,
                "password": "Password@12",
            },
            format="json",
            HTTP_X_CSRFTOKEN=token,
            HTTP_ORIGIN="https://testserver",
            HTTP_X_FORWARDED_PROTO="https",
            SERVER_PORT="443",
        )

        assert response.status_code == 201

    def test_login_requires_csrf(self):
        token = self.bootstrap()
        User.objects.create_user(
            email=self.email, full_name="CSRF User", password="Password@12"
        )

        response = self.client.post(
            "/api/auth/login",
            {"email": self.email, "password": "Password@12"},
            format="json",
        )

        assert response.status_code == 403

        response = self.client.post(
            "/api/auth/login",
            {"email": self.email, "password": "Password@12"},
            format="json",
            HTTP_X_CSRFTOKEN=token,
        )

        assert response.status_code == 200

    def test_logout_requires_csrf(self):
        token = self.bootstrap()
        self.client.post(
            "/api/auth/register",
            {
                "full_name": "CSRF User",
                "email": self.email,
                "password": "Password@12",
            },
            format="json",
            HTTP_X_CSRFTOKEN=token,
        )

        assert self.client.post("/api/auth/logout").status_code == 403
        assert self.client.get("/api/auth/me").status_code == 200

        token = self.client.cookies["csrftoken"].value
        assert (
            self.client.post(
                "/api/auth/logout", HTTP_X_CSRFTOKEN=token
            ).status_code
            == 204
        )
