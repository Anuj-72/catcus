from django.conf import settings
from django.db import models
from django.db.models import Q


class Task(models.Model):
    class Status(models.TextChoices):
        TODO = "To-Do", "To-Do"
        IN_PROGRESS = "In-Progress", "In-Progress"
        IN_REVIEW = "In-Review", "In-Review"
        DONE = "Done", "Done"

    project = models.ForeignKey(
        "projects.Project", on_delete=models.CASCADE, related_name="tasks"
    )
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True, default="")
    status = models.CharField(
        max_length=20, choices=Status.choices, default=Status.TODO
    )
    assignee = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="assigned_tasks",
    )
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="created_tasks",
    )
    source_tr = models.OneToOneField(
        "TaskRequest",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="task",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["project", "status"], name="idx_task_project_status"),
            models.Index(fields=["assignee"], name="idx_task_assignee"),
        ]
        constraints = [
            models.CheckConstraint(
                condition=Q(
                    status__in=["To-Do", "In-Progress", "In-Review", "Done"]
                ),
                name="ck_task_status",
            )
        ]

    def __str__(self) -> str:
        return self.title


class TaskComment(models.Model):
    task = models.ForeignKey(Task, on_delete=models.CASCADE, related_name="comments")
    author = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="task_comments",
    )
    body = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["created_at"]
        indexes = [
            models.Index(
                fields=["task", "created_at"], name="idx_task_comment_task_created"
            )
        ]

    def __str__(self) -> str:
        return f"comment on {self.task_id}"


class TaskRequest(models.Model):
    class Status(models.TextChoices):
        OPEN = "open", "open"
        CHANGES_REQUESTED = "changes requested", "changes requested"
        ACCEPTED = "accepted", "accepted"
        REJECTED = "rejected", "rejected"

    project = models.ForeignKey(
        "projects.Project", on_delete=models.CASCADE, related_name="task_requests"
    )
    requester = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="task_requests",
    )
    title = models.CharField(max_length=200)
    description = models.TextField()
    status = models.CharField(
        max_length=20, choices=Status.choices, default=Status.OPEN
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(
                fields=["project", "status"], name="idx_tr_project_status"
            )
        ]
        constraints = [
            models.CheckConstraint(
                condition=Q(
                    status__in=[
                        "open",
                        "changes requested",
                        "accepted",
                        "rejected",
                    ]
                ),
                name="ck_task_request_status",
            )
        ]

    def __str__(self) -> str:
        return self.title


class TaskRequestComment(models.Model):
    task_request = models.ForeignKey(
        TaskRequest, on_delete=models.CASCADE, related_name="comments"
    )
    author = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="task_request_comments",
    )
    parent = models.ForeignKey(
        "self",
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="replies",
    )
    body = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["created_at"]
        indexes = [
            models.Index(
                fields=["task_request", "created_at"],
                name="idx_tr_comment_tr_created",
            )
        ]

    def __str__(self) -> str:
        return f"comment on request {self.task_request_id}"


class Checkpoint(models.Model):
    task = models.ForeignKey(
        Task, on_delete=models.CASCADE, related_name="checkpoints"
    )
    title = models.CharField(max_length=200)
    is_complete = models.BooleanField(default=False)
    position = models.PositiveSmallIntegerField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["position"]
        constraints = [
            models.UniqueConstraint(
                fields=["task", "position"], name="uq_checkpoint_position"
            ),
            models.CheckConstraint(
                condition=Q(position__gte=1, position__lte=5),
                name="ck_checkpoint_position",
            ),
        ]

    def __str__(self) -> str:
        return self.title