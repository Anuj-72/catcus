from django.db import transaction
from django.db.models import Max
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework.exceptions import PermissionDenied, ValidationError

from projects.models import ProjectMembership
from projects.services import get_membership

from .models import Checkpoint, Task

ADMIN_TRANSITIONS = {
    (Task.Status.IN_REVIEW, Task.Status.DONE),
    (Task.Status.IN_REVIEW, Task.Status.IN_PROGRESS),
}
ASSIGNEE_TRANSITIONS = {
    (Task.Status.TODO, Task.Status.IN_PROGRESS),
    (Task.Status.IN_PROGRESS, Task.Status.IN_REVIEW),
}


def get_task_and_membership(user, pk):
    """Return the task and the caller's membership; hide the task with a 404."""
    task = get_object_or_404(Task, pk=pk)
    return task, get_membership(user, task.project)


def get_task_for_member(user, pk):
    return get_task_and_membership(user, pk)[0]


def require_team_member(project, user_id):
    membership = ProjectMembership.objects.filter(
        project=project, user_id=user_id, role=ProjectMembership.Role.TEAM_MEMBER
    ).first()
    if membership is None:
        raise ValidationError({"detail": "assignee_not_member"})
    return membership


def create_task(project, issuer, title, description="", assignee_id=None):
    if assignee_id is not None:
        require_team_member(project, assignee_id)
    return Task.objects.create(
        project=project,
        created_by=issuer,
        title=title,
        description=description,
        assignee_id=assignee_id,
    )


def update_task(task, membership, data):
    is_admin = membership.role == ProjectMembership.Role.ADMIN
    is_assignee = task.assignee_id == membership.user_id
    if is_admin:
        allowed = {"title", "description", "assignee_id", "status"}
    elif is_assignee:
        allowed = {"status"}
    else:
        allowed = set()
    if not set(data) <= allowed:
        raise PermissionDenied

    if "assignee_id" in data:
        if data["assignee_id"] is None:
            task.assignee = None
            task.status = Task.Status.TODO
        else:
            require_team_member(task.project, data["assignee_id"])
            task.assignee_id = data["assignee_id"]

    if "status" in data:
        new_status = data["status"]
        if new_status != task.status:
            transitions = ADMIN_TRANSITIONS if is_admin else ASSIGNEE_TRANSITIONS
            if (task.status, new_status) not in transitions:
                raise ValidationError({"detail": "invalid_transition"})
            if new_status == Task.Status.DONE and task.checkpoints.exclude(
                is_complete=True
            ).exists():
                raise ValidationError({"detail": "checkpoints_incomplete"})
        task.status = new_status

    for field in ("title", "description"):
        if field in data:
            setattr(task, field, data[field])

    task.save()
    return task


@transaction.atomic
def create_checkpoint(task, title):
    # Lock the task so concurrent creates cannot reuse a position.
    task = Task.objects.select_for_update().get(pk=task.pk)
    last = task.checkpoints.aggregate(Max("position"))["position__max"] or 0
    if last >= 5:
        raise ValidationError({"detail": "checkpoint_limit"})
    return Checkpoint.objects.create(task=task, title=title, position=last + 1)


def unassign_member_tasks(project, user_id):
    Task.objects.filter(project=project, assignee_id=user_id).update(
        assignee=None,
        status=Task.Status.TODO,
        updated_at=timezone.now(),
    )