from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response
from rest_framework.views import APIView

from projects.models import Project, ProjectMembership
from projects.services import get_membership, require_admin
from projects.views import paginated_response

from .models import Checkpoint, Task, TaskRequest
from .serializers import (
    CheckpointCreateSerializer,
    CheckpointSerializer,
    CheckpointUpdateSerializer,
    RejectSerializer,
    RequestChangesSerializer,
    TaskCommentSerializer,
    TaskCommentWriteSerializer,
    TaskCreateSerializer,
    TaskFilterSerializer,
    TaskRequestCommentSerializer,
    TaskRequestCommentWriteSerializer,
    TaskRequestCreateSerializer,
    TaskRequestFilterSerializer,
    TaskRequestSerializer,
    TaskRequestUpdateSerializer,
    TaskSerializer,
    TaskUpdateSerializer,
)
from .services import (
    accept_task_request,
    add_task_request_comment,
    create_checkpoint,
    create_task,
    get_task_and_membership,
    get_task_for_member,
    get_task_request_for_member,
    reject_task_request,
    request_changes,
    resubmit_task_request,
    submit_task_request,
    update_task,
    update_task_request,
)


class ProjectTaskListCreateView(APIView):
    def get(self, request, pk):
        project = get_object_or_404(Project, pk=pk)
        get_membership(request.user, project)
        filters = TaskFilterSerializer(data=request.query_params)
        filters.is_valid(raise_exception=True)
        data = filters.validated_data

        queryset = project.tasks.select_related(
            "assignee", "created_by"
        ).prefetch_related("checkpoints")
        if data.get("status"):
            queryset = queryset.filter(status=data["status"])
        if data.get("assignee_id"):
            queryset = queryset.filter(assignee_id=data["assignee_id"])
        if data.get("unassigned"):
            queryset = queryset.filter(assignee__isnull=True)
        return paginated_response(request, queryset, TaskSerializer)

    def post(self, request, pk):
        project = get_object_or_404(Project, pk=pk)
        require_admin(request.user, project)
        serializer = TaskCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        task = create_task(
            project=project, issuer=request.user, **serializer.validated_data
        )
        return Response(
            TaskSerializer(task).data, status=status.HTTP_201_CREATED
        )


class TaskDetailView(APIView):
    def get(self, request, pk):
        task = get_task_for_member(request.user, pk)
        return Response(TaskSerializer(task).data)

    def patch(self, request, pk):
        task, membership = get_task_and_membership(request.user, pk)
        serializer = TaskUpdateSerializer(data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        task = update_task(task, membership, serializer.validated_data)
        return Response(TaskSerializer(task).data)

    def delete(self, request, pk):
        task = get_object_or_404(Task, pk=pk)
        require_admin(request.user, task.project)
        task.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class TaskCommentListCreateView(APIView):
    def get(self, request, pk):
        task = get_task_for_member(request.user, pk)
        queryset = task.comments.select_related("author").order_by("created_at")
        return paginated_response(request, queryset, TaskCommentSerializer)

    def post(self, request, pk):
        task = get_task_for_member(request.user, pk)
        serializer = TaskCommentWriteSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        comment = task.comments.create(
            author=request.user, body=serializer.validated_data["body"]
        )
        return Response(
            TaskCommentSerializer(comment).data,
            status=status.HTTP_201_CREATED,
        )


class TaskCheckpointListCreateView(APIView):
    def get(self, request, pk):
        task = get_task_for_member(request.user, pk)
        return Response(CheckpointSerializer(task.checkpoints.all(), many=True).data)

    def post(self, request, pk):
        task = get_task_for_member(request.user, pk)
        if task.created_by_id != request.user.id:
            raise PermissionDenied
        serializer = CheckpointCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        checkpoint = create_checkpoint(task, serializer.validated_data["title"])
        return Response(
            CheckpointSerializer(checkpoint).data,
            status=status.HTTP_201_CREATED,
        )


class CheckpointDetailView(APIView):
    def patch(self, request, pk):
        checkpoint = get_object_or_404(Checkpoint, pk=pk)
        task = checkpoint.task
        get_membership(request.user, task.project)
        serializer = CheckpointUpdateSerializer(data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        if "title" in data and task.created_by_id != request.user.id:
            raise PermissionDenied
        if "is_complete" in data and task.assignee_id != request.user.id:
            raise PermissionDenied

        for field, value in data.items():
            setattr(checkpoint, field, value)
        checkpoint.save()
        return Response(CheckpointSerializer(checkpoint).data)


def task_request_for_admin(request, pk):
    """Fetch the TR, hiding it with a 404 from non-members and denying non-Admins."""
    task_request = get_object_or_404(TaskRequest, pk=pk)
    require_admin(request.user, task_request.project)
    return task_request


class ProjectTaskRequestListCreateView(APIView):
    def get(self, request, pk):
        project = get_object_or_404(Project, pk=pk)
        get_membership(request.user, project)
        filters = TaskRequestFilterSerializer(data=request.query_params)
        filters.is_valid(raise_exception=True)
        data = filters.validated_data

        queryset = project.task_requests.select_related("requester")
        if data.get("status"):
            queryset = queryset.filter(status=data["status"])
        if data.get("requester_id"):
            queryset = queryset.filter(requester_id=data["requester_id"])
        return paginated_response(request, queryset, TaskRequestSerializer)

    def post(self, request, pk):
        project = get_object_or_404(Project, pk=pk)
        membership = get_membership(request.user, project)
        if membership.role != ProjectMembership.Role.TEAM_MEMBER:
            raise PermissionDenied
        serializer = TaskRequestCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        task_request = submit_task_request(
            project=project, requester=request.user, **serializer.validated_data
        )
        return Response(
            TaskRequestSerializer(task_request).data,
            status=status.HTTP_201_CREATED,
        )


class TaskRequestDetailView(APIView):
    def get(self, request, pk):
        task_request = get_task_request_for_member(request.user, pk)
        return Response(TaskRequestSerializer(task_request).data)

    def patch(self, request, pk):
        task_request = get_task_request_for_member(request.user, pk)
        serializer = TaskRequestUpdateSerializer(
            data=request.data, partial=True
        )
        serializer.is_valid(raise_exception=True)
        task_request = update_task_request(
            task_request, request.user, serializer.validated_data
        )
        return Response(TaskRequestSerializer(task_request).data)


class TaskRequestResubmitView(APIView):
    def post(self, request, pk):
        task_request = get_task_request_for_member(request.user, pk)
        task_request = resubmit_task_request(task_request, request.user)
        return Response(TaskRequestSerializer(task_request).data)


class TaskRequestRequestChangesView(APIView):
    def post(self, request, pk):
        task_request = task_request_for_admin(request, pk)
        serializer = RequestChangesSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        task_request = request_changes(
            task_request, request.user, serializer.validated_data["comment"]
        )
        return Response(TaskRequestSerializer(task_request).data)


class TaskRequestRejectView(APIView):
    def post(self, request, pk):
        task_request = task_request_for_admin(request, pk)
        serializer = RejectSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        task_request = reject_task_request(
            task_request, request.user, serializer.validated_data["comment"]
        )
        return Response(TaskRequestSerializer(task_request).data)


class TaskRequestAcceptView(APIView):
    def post(self, request, pk):
        task_request = task_request_for_admin(request, pk)
        task = accept_task_request(task_request)
        return Response(TaskSerializer(task).data, status=status.HTTP_201_CREATED)


class TaskRequestCommentListCreateView(APIView):
    def get(self, request, pk):
        task_request = get_task_request_for_member(request.user, pk)
        queryset = task_request.comments.select_related("author")
        return paginated_response(request, queryset, TaskRequestCommentSerializer)

    def post(self, request, pk):
        task_request = get_task_request_for_member(request.user, pk)
        serializer = TaskRequestCommentWriteSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        comment = add_task_request_comment(
            task_request, request.user, data["body"], data["parent_id"]
        )
        return Response(
            TaskRequestCommentSerializer(comment).data,
            status=status.HTTP_201_CREATED,
        )