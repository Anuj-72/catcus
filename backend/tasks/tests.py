from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIClient

from projects.models import Project, ProjectMembership

from .models import Checkpoint, Task, TaskComment

User = get_user_model()


class TaskApiTests(TestCase):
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
        self.other = User.objects.create_user(
            email="other@example.com",
            full_name="Other User",
            password="Password@12",
        )
        self.outsider = User.objects.create_user(
            email="outsider@example.com",
            full_name="Outsider User",
            password="Password@12",
        )
        self.client.force_login(self.admin)
        response = self.client.post(
            "/api/projects", {"name": "Alpha"}, format="json"
        )
        assert response.status_code == 201
        self.project = Project.objects.get(pk=response.json()["id"])
        ProjectMembership.objects.create(
            project=self.project,
            user=self.member,
            role=ProjectMembership.Role.TEAM_MEMBER,
        )
        ProjectMembership.objects.create(
            project=self.project,
            user=self.other,
            role=ProjectMembership.Role.TEAM_MEMBER,
        )

    def make_task(self, **overrides):
        response = self.client.post(
            f"/api/projects/{self.project.id}/tasks",
            {"title": "Do work", **overrides},
            format="json",
        )
        assert response.status_code == 201, response.content
        return Task.objects.get(pk=response.json()["id"])

    def set_status(self, task, user, value):
        self.client.force_login(user)
        return self.client.patch(
            f"/api/tasks/{task.id}", {"status": value}, format="json"
        )

    def test_admin_creates_an_unassigned_task(self):
        response = self.client.post(
            f"/api/projects/{self.project.id}/tasks",
            {"title": "Do work", "description": "Details"},
            format="json",
        )

        assert response.status_code == 201
        body = response.json()
        assert body["status"] == "To-Do"
        assert body["assignee"] is None
        assert body["issuer"]["id"] == str(self.admin.id)
        assert body["source_tr_id"] is None
        assert body["checkpoints_complete"] == 0
        assert body["checkpoints_total"] == 0

    def test_team_member_cannot_create_or_delete_tasks(self):
        task = self.make_task()
        self.client.force_login(self.member)

        create = self.client.post(
            f"/api/projects/{self.project.id}/tasks",
            {"title": "Nope"},
            format="json",
        )
        delete = self.client.delete(f"/api/tasks/{task.id}")

        assert create.status_code == 403
        assert delete.status_code == 403

    def test_task_list_is_scoped_and_filterable(self):
        assigned = self.make_task(assignee_id=str(self.member.id))
        free = self.make_task(title="Free")
        self.make_task(assignee_id=str(self.other.id))

        self.client.force_login(self.member)
        listing = self.client.get(f"/api/projects/{self.project.id}/tasks")
        assigned_rows = self.client.get(
            f"/api/projects/{self.project.id}/tasks",
            {"assignee_id": str(self.member.id)},
        )
        unassigned_rows = self.client.get(
            f"/api/projects/{self.project.id}/tasks", {"unassigned": "true"}
        )
        done_rows = self.client.get(
            f"/api/projects/{self.project.id}/tasks", {"status": "Done"}
        )

        assert listing.status_code == 200
        assert listing.json()["count"] == 3
        assert [row["id"] for row in assigned_rows.json()["results"]] == [
            assigned.id
        ]
        assert [row["id"] for row in unassigned_rows.json()["results"]] == [
            free.id
        ]
        assert done_rows.json()["count"] == 0

        self.client.force_login(self.outsider)
        assert (
            self.client.get(
                f"/api/projects/{self.project.id}/tasks"
            ).status_code
            == 404
        )

    def test_assignee_must_be_a_team_member(self):
        for user in (self.admin, self.outsider):
            response = self.client.post(
                f"/api/projects/{self.project.id}/tasks",
                {"title": "Work", "assignee_id": str(user.id)},
                format="json",
            )
            assert response.status_code == 400
            assert response.json() == {"detail": "assignee_not_member"}

        task = self.make_task()
        response = self.client.patch(
            f"/api/tasks/{task.id}",
            {"assignee_id": str(self.outsider.id)},
            format="json",
        )
        assert response.status_code == 400
        assert response.json() == {"detail": "assignee_not_member"}

    def test_unassigning_resets_to_todo_and_reassigning_keeps_status(self):
        task = self.make_task(assignee_id=str(self.member.id))
        assert self.set_status(task, self.member, "In-Progress").status_code == 200

        self.client.force_login(self.admin)
        reassigned = self.client.patch(
            f"/api/tasks/{task.id}",
            {"assignee_id": str(self.other.id)},
            format="json",
        )
        unassigned = self.client.patch(
            f"/api/tasks/{task.id}", {"assignee_id": None}, format="json"
        )

        assert reassigned.status_code == 200
        assert reassigned.json()["status"] == "In-Progress"
        assert reassigned.json()["assignee"]["id"] == str(self.other.id)
        assert unassigned.json()["status"] == "To-Do"
        assert unassigned.json()["assignee"] is None

    def test_assignee_moves_work_through_the_pipeline(self):
        task = self.make_task(assignee_id=str(self.member.id))
        self.client.force_login(self.member)

        started = self.client.patch(
            f"/api/tasks/{task.id}", {"status": "In-Progress"}, format="json"
        )
        reviewed = self.client.patch(
            f"/api/tasks/{task.id}", {"status": "In-Review"}, format="json"
        )
        approved = self.client.patch(
            f"/api/tasks/{task.id}", {"status": "Done"}, format="json"
        )
        title = self.client.patch(
            f"/api/tasks/{task.id}", {"title": "Hijacked"}, format="json"
        )

        assert started.status_code == 200
        assert reviewed.status_code == 200
        assert approved.status_code == 400
        assert approved.json() == {"detail": "invalid_transition"}
        assert title.status_code == 403

    def test_other_team_member_cannot_change_status(self):
        task = self.make_task(assignee_id=str(self.member.id))
        response = self.set_status(task, self.other, "In-Progress")

        assert response.status_code == 403

    def test_admin_cannot_move_an_unassigned_task(self):
        task = self.make_task()
        response = self.set_status(task, self.admin, "In-Progress")

        assert response.status_code == 400
        assert response.json() == {"detail": "invalid_transition"}

    def test_done_requires_complete_checkpoints(self):
        task = self.make_task(assignee_id=str(self.member.id))
        for title in ("One", "Two"):
            response = self.client.post(
                f"/api/tasks/{task.id}/checkpoints",
                {"title": title},
                format="json",
            )
            assert response.status_code == 201

        self.set_status(task, self.member, "In-Progress")
        self.set_status(task, self.member, "In-Review")
        blocked = self.set_status(task, self.admin, "Done")

        assert blocked.status_code == 400
        assert blocked.json() == {"detail": "checkpoints_incomplete"}

        self.client.force_login(self.member)
        for checkpoint in task.checkpoints.all():
            response = self.client.patch(
                f"/api/checkpoints/{checkpoint.id}",
                {"is_complete": True},
                format="json",
            )
            assert response.status_code == 200

        approved = self.set_status(task, self.admin, "Done")

        assert approved.status_code == 200
        assert approved.json()["status"] == "Done"
        assert approved.json()["checkpoints_complete"] == 2
        assert approved.json()["checkpoints_total"] == 2

    def test_zero_checkpoints_can_be_done(self):
        task = self.make_task(assignee_id=str(self.member.id))
        self.set_status(task, self.member, "In-Progress")
        self.set_status(task, self.member, "In-Review")

        response = self.set_status(task, self.admin, "Done")

        assert response.status_code == 200
        assert response.json()["status"] == "Done"

    def test_admin_returns_reviewed_work_to_in_progress(self):
        task = self.make_task(assignee_id=str(self.member.id))
        self.set_status(task, self.member, "In-Progress")
        self.set_status(task, self.member, "In-Review")

        response = self.set_status(task, self.admin, "In-Progress")

        assert response.status_code == 200
        assert response.json()["status"] == "In-Progress"

    def test_checkpoint_limit_and_issuer_only_creation(self):
        task = self.make_task(assignee_id=str(self.member.id))
        self.client.force_login(self.member)
        forbidden = self.client.post(
            f"/api/tasks/{task.id}/checkpoints",
            {"title": "Nope"},
            format="json",
        )
        assert forbidden.status_code == 403

        self.client.force_login(self.admin)
        for position in range(1, 6):
            response = self.client.post(
                f"/api/tasks/{task.id}/checkpoints",
                {"title": f"Step {position}"},
                format="json",
            )
            assert response.status_code == 201
            assert response.json()["position"] == position

        sixth = self.client.post(
            f"/api/tasks/{task.id}/checkpoints",
            {"title": "Step 6"},
            format="json",
        )
        listing = self.client.get(f"/api/tasks/{task.id}/checkpoints")

        assert sixth.status_code == 400
        assert sixth.json() == {"detail": "checkpoint_limit"}
        assert [row["position"] for row in listing.json()] == [1, 2, 3, 4, 5]

    def test_checkpoint_field_permissions(self):
        task = self.make_task(assignee_id=str(self.member.id))
        checkpoint = Checkpoint.objects.create(task=task, title="Step", position=1)

        self.client.force_login(self.admin)
        completed_by_issuer = self.client.patch(
            f"/api/checkpoints/{checkpoint.id}",
            {"is_complete": True},
            format="json",
        )
        assert completed_by_issuer.status_code == 403

        self.client.force_login(self.member)
        renamed_by_assignee = self.client.patch(
            f"/api/checkpoints/{checkpoint.id}",
            {"title": "Renamed"},
            format="json",
        )
        completed = self.client.patch(
            f"/api/checkpoints/{checkpoint.id}",
            {"is_complete": True},
            format="json",
        )
        assert renamed_by_assignee.status_code == 403
        assert completed.status_code == 200
        assert completed.json()["is_complete"] is True

        self.client.force_login(self.admin)
        renamed = self.client.patch(
            f"/api/checkpoints/{checkpoint.id}",
            {"title": "Renamed"},
            format="json",
        )
        assert renamed.status_code == 200
        assert renamed.json()["title"] == "Renamed"

    def test_comments_are_flat_and_member_scoped(self):
        task = self.make_task()

        self.client.force_login(self.member)
        first = self.client.post(
            f"/api/tasks/{task.id}/comments",
            {"body": "Can I take this?"},
            format="json",
        )
        self.client.force_login(self.admin)
        second = self.client.post(
            f"/api/tasks/{task.id}/comments", {"body": "Assigned."}, format="json"
        )
        listing = self.client.get(f"/api/tasks/{task.id}/comments")
        blank = self.client.post(
            f"/api/tasks/{task.id}/comments", {"body": "   "}, format="json"
        )

        assert first.status_code == 201
        assert first.json()["author"]["id"] == str(self.member.id)
        assert second.status_code == 201
        assert [row["body"] for row in listing.json()["results"]] == [
            "Can I take this?",
            "Assigned.",
        ]
        assert blank.status_code == 400

        self.client.force_login(self.outsider)
        assert (
            self.client.post(
                f"/api/tasks/{task.id}/comments", {"body": "Hi"}, format="json"
            ).status_code
            == 404
        )
        assert self.client.get(f"/api/tasks/{task.id}/comments").status_code == 404

    def test_non_member_cannot_read_task_children(self):
        task = self.make_task()
        Checkpoint.objects.create(task=task, title="Step", position=1)
        self.client.force_login(self.outsider)

        assert self.client.get(f"/api/tasks/{task.id}").status_code == 404
        assert (
            self.client.get(f"/api/tasks/{task.id}/checkpoints").status_code == 404
        )

    def test_removing_a_member_unassigns_and_resets_their_tasks(self):
        task = self.make_task(assignee_id=str(self.member.id))
        untouched = self.make_task(assignee_id=str(self.other.id))
        self.set_status(task, self.member, "In-Progress")

        self.client.force_login(self.admin)
        response = self.client.delete(
            f"/api/projects/{self.project.id}/members/{self.member.id}"
        )

        task.refresh_from_db()
        untouched.refresh_from_db()
        assert response.status_code == 204
        assert task.assignee is None
        assert task.status == "To-Do"
        assert untouched.assignee_id == self.other.id

    def test_deleting_a_task_cascades_comments_and_checkpoints(self):
        task = self.make_task()
        comment = TaskComment.objects.create(
            task=task, author=self.admin, body="note"
        )
        checkpoint = Checkpoint.objects.create(task=task, title="Step", position=1)

        response = self.client.delete(f"/api/tasks/{task.id}")

        assert response.status_code == 204
        assert not TaskComment.objects.filter(pk=comment.pk).exists()
        assert not Checkpoint.objects.filter(pk=checkpoint.pk).exists()

    def test_deleting_a_project_cascades_tasks(self):
        task = self.make_task()
        TaskComment.objects.create(task=task, author=self.admin, body="note")
        Checkpoint.objects.create(task=task, title="Step", position=1)

        response = self.client.delete(
            f"/api/projects/{self.project.id}",
            {"confirm_name": "Alpha"},
            format="json",
        )

        assert response.status_code == 204
        assert not Task.objects.exists()
        assert not TaskComment.objects.exists()
        assert not Checkpoint.objects.exists()

    def test_unauthenticated_requests_are_rejected(self):
        task = self.make_task()
        anonymous = APIClient()

        assert anonymous.get(f"/api/tasks/{task.id}").status_code == 401
        assert (
            anonymous.post(
                f"/api/projects/{self.project.id}/tasks",
                {"title": "Work"},
                format="json",
            ).status_code
            == 401
        )


class TaskCsrfTests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email="csrf@example.com",
            full_name="CSRF User",
            password="Password@12",
        )
        self.project = Project.objects.create(name="Alpha")
        ProjectMembership.objects.create(
            project=self.project,
            user=self.user,
            role=ProjectMembership.Role.ADMIN,
        )
        self.client = APIClient(enforce_csrf_checks=True)
        self.client.force_login(self.user)

    def test_task_mutations_require_csrf(self):
        response = self.client.post(
            f"/api/projects/{self.project.id}/tasks",
            {"title": "Work"},
            format="json",
        )
        assert response.status_code == 403

        token = self.client.get("/api/auth/csrf").json()["csrf_token"]
        response = self.client.post(
            f"/api/projects/{self.project.id}/tasks",
            {"title": "Work"},
            format="json",
            HTTP_X_CSRFTOKEN=token,
        )

        assert response.status_code == 201