from django.db import transaction
from django.db.models import Max
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework.exceptions import PermissionDenied, ValidationError

from projects.models import ProjectMembership
from projects.services import get_membership

from .models import Checkpoint, Task, TaskRequest, TaskRequestComment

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


def get_task_request_and_membership(user, pk):
    """Return the TR and the caller's membership; hide it with a 404."""
    task_request = get_object_or_404(TaskRequest, pk=pk)
    return task_request, get_membership(user, task_request.project)


def get_task_request_for_member(user, pk):
    return get_task_request_and_membership(user, pk)[0]


@transaction.atomic
def submit_task_request(project, requester, title, description, comment=""):
    task_request = TaskRequest.objects.create(
        project=project,
        requester=requester,
        title=title,
        description=description,
    )
    if comment:
        TaskRequestComment.objects.create(
            task_request=task_request, author=requester, body=comment
        )
    return task_request


def add_task_request_comment(task_request, author, body, parent_id=None):
    if parent_id is not None and not task_request.comments.filter(
        pk=parent_id
    ).exists():
        raise ValidationError({"detail": "invalid_parent"})
    return TaskRequestComment.objects.create(
        task_request=task_request,
        author=author,
        body=body,
        parent_id=parent_id,
    )


def update_task_request(task_request, user, data):
    if task_request.requester_id != user.id:
        raise PermissionDenied
    if task_request.status != TaskRequest.Status.CHANGES_REQUESTED:
        raise ValidationError({"detail": "not_editable"})
    for field, value in data.items():
        setattr(task_request, field, value)
    task_request.save()
    return task_request


def resubmit_task_request(task_request, user):
    if task_request.requester_id != user.id:
        raise PermissionDenied
    if task_request.status != TaskRequest.Status.CHANGES_REQUESTED:
        raise ValidationError({"detail": "not_editable"})
    task_request.status = TaskRequest.Status.OPEN
    task_request.save()
    return task_request


def _lock_open_task_request(task_request):
    # Lock the row so concurrent reviews cannot both act on an open TR.
    task_request = TaskRequest.objects.select_for_update().get(pk=task_request.pk)
    if task_request.status != TaskRequest.Status.OPEN:
        raise ValidationError({"detail": "invalid_transition"})
    return task_request


@transaction.atomic
def request_changes(task_request, admin, comment):
    task_request = _lock_open_task_request(task_request)
    TaskRequestComment.objects.create(
        task_request=task_request, author=admin, body=comment
    )
    task_request.status = TaskRequest.Status.CHANGES_REQUESTED
    task_request.save()
    return task_request


@transaction.atomic
def reject_task_request(task_request, admin, comment=""):
    task_request = _lock_open_task_request(task_request)
    if comment:
        TaskRequestComment.objects.create(
            task_request=task_request, author=admin, body=comment
        )
    task_request.status = TaskRequest.Status.REJECTED
    task_request.save()
    return task_request


@transaction.atomic
def accept_task_request(task_request):
    task_request = _lock_open_task_request(task_request)
    require_team_member(task_request.project, task_request.requester_id)
    task = Task.objects.create(
        project=task_request.project,
        created_by=task_request.requester,
        assignee=task_request.requester,
        source_tr=task_request,
        title=task_request.title,
        description=task_request.description,
    )
    task_request.status = TaskRequest.Status.ACCEPTED
    task_request.save()
    return task