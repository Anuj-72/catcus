from unittest.mock import patch

from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIClient

from projects.models import Project, ProjectMembership

from .models import Checkpoint, Task, TaskComment, TaskRequest, TaskRequestComment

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


class TaskRequestApiTests(TestCase):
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
        for user in (self.member, self.other):
            ProjectMembership.objects.create(
                project=self.project,
                user=user,
                role=ProjectMembership.Role.TEAM_MEMBER,
            )

    def submit(self, title="Need access", **overrides):
        self.client.force_login(self.member)
        response = self.client.post(
            f"/api/projects/{self.project.id}/task-requests",
            {
                "title": title,
                "description": "Please add SSO",
                **overrides,
            },
            format="json",
        )
        assert response.status_code == 201, response.content
        return TaskRequest.objects.get(pk=response.json()["id"])

    def test_submission_stores_first_comment_and_list_is_member_scoped(self):
        task_request = self.submit(comment="Urgent")

        assert task_request.status == "open"
        assert task_request.requester_id == self.member.id
        comment = TaskRequestComment.objects.get(task_request=task_request)
        assert comment.body == "Urgent"
        assert comment.author_id == self.member.id

        self.client.force_login(self.other)
        listing = self.client.get(
            f"/api/projects/{self.project.id}/task-requests"
        )
        by_status = self.client.get(
            f"/api/projects/{self.project.id}/task-requests",
            {"status": "rejected"},
        )
        by_requester = self.client.get(
            f"/api/projects/{self.project.id}/task-requests",
            {"requester_id": str(self.member.id)},
        )
        assert listing.json()["count"] == 1
        assert by_status.json()["count"] == 0
        assert by_requester.json()["results"][0]["id"] == task_request.id

        self.client.force_login(self.admin)
        forbidden = self.client.post(
            f"/api/projects/{self.project.id}/task-requests",
            {"title": "Nope", "description": "Nope"},
            format="json",
        )
        assert forbidden.status_code == 403

        self.client.force_login(self.outsider)
        assert (
            self.client.get(
                f"/api/projects/{self.project.id}/task-requests"
            ).status_code
            == 404
        )

    def test_edit_and_resubmit_follow_changes_requested(self):
        task_request = self.submit(comment="Initial")
        self.client.force_login(self.member)

        too_early = self.client.patch(
            f"/api/task-requests/{task_request.id}",
            {"title": "Rename"},
            format="json",
        )
        assert too_early.status_code == 400
        assert too_early.json() == {"detail": "not_editable"}

        self.client.force_login(self.admin)
        requested = self.client.post(
            f"/api/task-requests/{task_request.id}/request-changes",
            {"comment": "Add steps"},
            format="json",
        )
        assert requested.status_code == 200
        assert requested.json()["status"] == "changes requested"

        self.client.force_login(self.other)
        forbidden_edit = self.client.patch(
            f"/api/task-requests/{task_request.id}",
            {"title": "Hijack"},
            format="json",
        )
        forbidden_resubmit = self.client.post(
            f"/api/task-requests/{task_request.id}/resubmit"
        )
        assert forbidden_edit.status_code == 403
        assert forbidden_resubmit.status_code == 403

        self.client.force_login(self.member)
        edited = self.client.patch(
            f"/api/task-requests/{task_request.id}",
            {"title": "Need SSO", "description": "With steps"},
            format="json",
        )
        resubmitted = self.client.post(
            f"/api/task-requests/{task_request.id}/resubmit"
        )
        twice = self.client.post(
            f"/api/task-requests/{task_request.id}/resubmit"
        )

        assert edited.status_code == 200
        assert edited.json()["title"] == "Need SSO"
        assert resubmitted.status_code == 200
        assert resubmitted.json()["status"] == "open"
        assert twice.status_code == 400
        assert twice.json() == {"detail": "not_editable"}
        assert [
            row.body for row in task_request.comments.all()
        ] == ["Initial", "Add steps"]

    def test_only_admin_reviews_and_only_open_requests(self):
        task_request = self.submit()

        self.client.force_login(self.member)
        for action, body in (
            ("request-changes", {"comment": "x"}),
            ("reject", {}),
            ("accept", {}),
        ):
            response = self.client.post(
                f"/api/task-requests/{task_request.id}/{action}",
                body,
                format="json",
            )
            assert response.status_code == 403

        self.client.force_login(self.admin)
        blank = self.client.post(
            f"/api/task-requests/{task_request.id}/request-changes",
            {"comment": "  "},
            format="json",
        )
        assert blank.status_code == 400

        rejected = self.client.post(
            f"/api/task-requests/{task_request.id}/reject", {}, format="json"
        )
        again = self.client.post(
            f"/api/task-requests/{task_request.id}/accept"
        )
        assert rejected.status_code == 200
        assert rejected.json()["status"] == "rejected"
        assert again.status_code == 400
        assert again.json() == {"detail": "invalid_transition"}

        self.client.force_login(self.outsider)
        assert (
            self.client.post(
                f"/api/task-requests/{task_request.id}/accept"
            ).status_code
            == 404
        )

    def test_rejection_reason_is_the_latest_comment(self):
        with_reason = self.submit()
        self.client.force_login(self.admin)
        rejected = self.client.post(
            f"/api/task-requests/{with_reason.id}/reject",
            {"comment": "Out of scope"},
            format="json",
        )

        without_reason = self.submit()
        self.client.force_login(self.admin)
        plain = self.client.post(
            f"/api/task-requests/{without_reason.id}/reject", {}, format="json"
        )

        assert rejected.status_code == 200
        assert [
            row.body for row in with_reason.comments.all()
        ] == ["Out of scope"]
        assert plain.status_code == 200
        assert not without_reason.comments.exists()

    def test_accept_creates_one_task_assigned_to_the_requester(self):
        task_request = self.submit(description="Details")
        self.client.force_login(self.admin)

        response = self.client.post(f"/api/task-requests/{task_request.id}/accept")
        task = Task.objects.get()

        assert response.status_code == 201
        assert response.json()["status"] == "To-Do"
        assert response.json()["assignee"]["id"] == str(self.member.id)
        assert response.json()["issuer"]["id"] == str(self.member.id)
        assert response.json()["source_tr_id"] == task_request.id
        assert task.source_tr_id == task_request.id

        task_request.refresh_from_db()
        assert task_request.status == "accepted"

        twice = self.client.post(f"/api/task-requests/{task_request.id}/accept")
        assert twice.status_code == 400
        assert twice.json() == {"detail": "invalid_transition"}
        assert Task.objects.count() == 1

        self.client.force_login(self.member)
        detail = self.client.get(f"/api/tasks/{task.id}")
        assert detail.json()["source_tr_id"] == task_request.id

    def test_acceptance_rolls_back_when_task_creation_fails(self):
        task_request = self.submit()
        self.client.force_login(self.admin)
        self.client.raise_request_exception = False

        with patch(
            "tasks.services.Task.objects.create",
            side_effect=RuntimeError,
        ):
            response = self.client.post(
                f"/api/task-requests/{task_request.id}/accept"
            )

        task_request.refresh_from_db()
        assert response.status_code == 500
        assert task_request.status == "open"
        assert not Task.objects.exists()

    def test_replies_are_threaded_and_scoped_to_the_request(self):
        task_request = self.submit()
        other_request = self.submit(title="Other")
        self.client.force_login(self.other)

        root = self.client.post(
            f"/api/task-requests/{task_request.id}/comments",
            {"body": "Root"},
            format="json",
        )
        reply = self.client.post(
            f"/api/task-requests/{task_request.id}/comments",
            {"body": "Reply", "parent_id": root.json()["id"]},
            format="json",
        )
        invalid = self.client.post(
            f"/api/task-requests/{other_request.id}/comments",
            {"body": "Bad", "parent_id": root.json()["id"]},
            format="json",
        )
        listing = self.client.get(
            f"/api/task-requests/{task_request.id}/comments"
        )

        assert root.status_code == 201
        assert reply.status_code == 201
        assert reply.json()["parent_id"] == root.json()["id"]
        assert invalid.status_code == 400
        assert invalid.json() == {"detail": "invalid_parent"}
        assert [row["body"] for row in listing.json()["results"]] == [
            "Root",
            "Reply",
        ]

        self.client.force_login(self.outsider)
        assert (
            self.client.get(
                f"/api/task-requests/{task_request.id}/comments"
            ).status_code
            == 404
        )

    def test_member_removal_keeps_request_history(self):
        task_request = self.submit(comment="History")
        self.client.force_login(self.admin)

        response = self.client.delete(
            f"/api/projects/{self.project.id}/members/{self.member.id}"
        )

        task_request.refresh_from_db()
        assert response.status_code == 204
        assert task_request.status == "open"
        assert task_request.requester_id == self.member.id
        assert task_request.comments.count() == 1

    def test_project_deletion_cascades_requests_and_comments(self):
        self.submit(comment="History")
        self.client.force_login(self.admin)

        response = self.client.delete(
            f"/api/projects/{self.project.id}",
            {"confirm_name": "Alpha"},
            format="json",
        )

        assert response.status_code == 204
        assert not TaskRequest.objects.exists()
        assert not TaskRequestComment.objects.exists()

    def test_unauthenticated_requests_are_rejected(self):
        task_request = self.submit()
        anonymous = APIClient()

        assert (
            anonymous.get(f"/api/task-requests/{task_request.id}").status_code
            == 401
        )
        assert (
            anonymous.get(
                f"/api/projects/{self.project.id}/task-requests"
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

    def test_task_request_mutations_require_csrf(self):
        member = User.objects.create_user(
            email="tr-csrf@example.com",
            full_name="TR CSRF User",
            password="Password@12",
        )
        ProjectMembership.objects.create(
            project=self.project,
            user=member,
            role=ProjectMembership.Role.TEAM_MEMBER,
        )
        self.client.force_login(member)
        payload = {"title": "Work", "description": "Details"}

        response = self.client.post(
            f"/api/projects/{self.project.id}/task-requests",
            payload,
            format="json",
        )
        assert response.status_code == 403

        token = self.client.get("/api/auth/csrf").json()["csrf_token"]
        response = self.client.post(
            f"/api/projects/{self.project.id}/task-requests",
            payload,
            format="json",
            HTTP_X_CSRFTOKEN=token,
        )

        assert response.status_code == 201