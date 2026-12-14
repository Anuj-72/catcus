from django.contrib.auth import get_user_model
from django.db import IntegrityError, transaction
from django.test import TestCase
from rest_framework.test import APIClient

from .models import Project, ProjectMembership

User = get_user_model()


class ProjectApiTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.admin = User.objects.create_user(
            email="admin@example.com",
            full_name="Admin User",
            password="Password@12",
        )
        self.member = User.objects.create_user(
            email="member@example.com",
            full_name="Member User",
            password="Password@12",
        )
        self.outsider = User.objects.create_user(
            email="outsider@example.com",
            full_name="Outsider User",
            password="Password@12",
        )
        self.client.force_login(self.admin)
        response = self.client.post(
            "/api/projects",
            {"name": "Alpha", "description": "First project"},
            format="json",
        )
        assert response.status_code == 201
        self.project = Project.objects.get(pk=response.json()["id"])

    def add_member(self, user=None, role=ProjectMembership.Role.TEAM_MEMBER):
        return ProjectMembership.objects.create(
            project=self.project, user=user or self.member, role=role
        )

    def test_create_project_makes_the_caller_admin(self):
        assert self.project.name == "Alpha"
        membership = ProjectMembership.objects.get(
            project=self.project, user=self.admin
        )
        assert membership.role == ProjectMembership.Role.ADMIN

    def test_create_rejects_a_blank_name(self):
        response = self.client.post(
            "/api/projects", {"name": "   "}, format="json"
        )

        assert response.status_code == 400
        assert Project.objects.count() == 1

    def test_list_shows_only_joined_projects(self):
        other = Project.objects.create(name="Beta")
        ProjectMembership.objects.create(
            project=other, user=self.outsider, role=ProjectMembership.Role.ADMIN
        )

        response = self.client.get("/api/projects")

        assert response.status_code == 200
        assert [row["id"] for row in response.json()["results"]] == [
            self.project.id
        ]

    def test_list_is_paginated(self):
        for number in range(21):
            self.client.post(
                "/api/projects", {"name": f"Project {number}"}, format="json"
            )

        response = self.client.get("/api/projects")

        body = response.json()
        assert body["count"] == 22
        assert len(body["results"]) == 20
        assert body["next"]

    def test_non_member_cannot_read_the_project(self):
        self.client.force_login(self.outsider)

        response = self.client.get(f"/api/projects/{self.project.id}")

        assert response.status_code == 404

    def test_member_can_read_but_not_edit_or_delete(self):
        self.add_member()
        self.client.force_login(self.member)

        assert self.client.get(f"/api/projects/{self.project.id}").status_code == 200

        patch = self.client.patch(
            f"/api/projects/{self.project.id}",
            {"name": "Hijacked"},
            format="json",
        )
        delete = self.client.delete(
            f"/api/projects/{self.project.id}",
            {"confirm_name": "Alpha"},
            format="json",
        )

        assert patch.status_code == 403
        assert delete.status_code == 403

    def test_project_payload_includes_the_callers_role(self):
        self.add_member()

        admin_detail = self.client.get(
            f"/api/projects/{self.project.id}"
        ).json()
        created = self.client.post(
            "/api/projects", {"name": "Gamma"}, format="json"
        ).json()
        self.client.force_login(self.member)
        member_detail = self.client.get(
            f"/api/projects/{self.project.id}"
        ).json()
        member_list = self.client.get("/api/projects").json()["results"]

        assert admin_detail["role"] == ProjectMembership.Role.ADMIN
        assert created["role"] == ProjectMembership.Role.ADMIN
        assert member_detail["role"] == ProjectMembership.Role.TEAM_MEMBER
        assert member_list[0]["role"] == ProjectMembership.Role.TEAM_MEMBER

    def test_admin_can_edit_the_project(self):
        response = self.client.patch(
            f"/api/projects/{self.project.id}",
            {"description": "Updated"},
            format="json",
        )

        assert response.status_code == 200
        self.project.refresh_from_db()
        assert self.project.name == "Alpha"
        assert self.project.description == "Updated"

    def test_delete_requires_the_matching_name(self):
        missing = self.client.delete(f"/api/projects/{self.project.id}")
        wrong = self.client.delete(
            f"/api/projects/{self.project.id}",
            {"confirm_name": "alpha"},
            format="json",
        )

        assert missing.status_code == 400
        assert wrong.status_code == 400
        assert wrong.json() == {"detail": "name_mismatch"}
        assert Project.objects.filter(pk=self.project.id).exists()

    def test_delete_removes_the_project_and_memberships(self):
        self.add_member()

        response = self.client.delete(
            f"/api/projects/{self.project.id}",
            {"confirm_name": "Alpha"},
            format="json",
        )

        assert response.status_code == 204
        assert not Project.objects.filter(pk=self.project.id).exists()
        assert not ProjectMembership.objects.filter(
            project_id=self.project.id
        ).exists()

    def test_admin_adds_an_existing_account(self):
        response = self.client.post(
            f"/api/projects/{self.project.id}/members",
            {"email": "MEMBER@example.com"},
            format="json",
        )

        assert response.status_code == 201
        body = response.json()
        assert body["user"]["id"] == str(self.member.id)
        assert body["role"] == ProjectMembership.Role.TEAM_MEMBER

    def test_add_rejects_unknown_and_duplicate_accounts(self):
        unknown = self.client.post(
            f"/api/projects/{self.project.id}/members",
            {"email": "nobody@example.com"},
            format="json",
        )
        self.add_member()
        duplicate = self.client.post(
            f"/api/projects/{self.project.id}/members",
            {"email": "member@example.com"},
            format="json",
        )

        assert unknown.status_code == 404
        assert unknown.json() == {"detail": "account_not_found"}
        assert duplicate.status_code == 409
        assert duplicate.json() == {"detail": "already_member"}

    def test_member_cannot_add_members(self):
        self.add_member()
        self.client.force_login(self.member)

        response = self.client.post(
            f"/api/projects/{self.project.id}/members",
            {"email": "outsider@example.com"},
            format="json",
        )

        assert response.status_code == 403

    def test_members_are_listed_for_members_only(self):
        self.add_member()
        self.client.force_login(self.member)

        response = self.client.get(f"/api/projects/{self.project.id}/members")

        assert response.status_code == 200
        assert response.json()["count"] == 2

    def test_admin_removes_a_member(self):
        self.add_member()

        response = self.client.delete(
            f"/api/projects/{self.project.id}/members/{self.member.id}"
        )

        assert response.status_code == 204
        assert not ProjectMembership.objects.filter(
            project=self.project, user=self.member
        ).exists()

    def test_admin_cannot_remove_themselves(self):
        response = self.client.delete(
            f"/api/projects/{self.project.id}/members/{self.admin.id}"
        )

        assert response.status_code == 400
        assert response.json() == {"detail": "cannot_remove_admin"}

    def test_removing_a_non_member_is_not_found(self):
        response = self.client.delete(
            f"/api/projects/{self.project.id}/members/{self.member.id}"
        )

        assert response.status_code == 404

    def test_unauthenticated_requests_are_rejected(self):
        response = APIClient().get("/api/projects")

        assert response.status_code == 401
        assert response.json() == {"detail": "invalid_token"}

    def test_a_second_admin_membership_is_rejected(self):
        with self.assertRaises(IntegrityError):
            with transaction.atomic():
                ProjectMembership.objects.create(
                    project=self.project,
                    user=self.member,
                    role=ProjectMembership.Role.ADMIN,
                )


class ProjectCsrfTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email="csrf@example.com",
            full_name="CSRF User",
            password="Password@12",
        )
        self.client = APIClient(enforce_csrf_checks=True)
        self.client.force_login(self.user)

    def test_project_mutations_require_csrf(self):
        response = self.client.post(
            "/api/projects", {"name": "Alpha"}, format="json"
        )
        assert response.status_code == 403

        token = self.client.get("/api/auth/csrf").json()["csrf_token"]
        response = self.client.post(
            "/api/projects",
            {"name": "Alpha"},
            format="json",
            HTTP_X_CSRFTOKEN=token,
        )

        assert response.status_code == 201