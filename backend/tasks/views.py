from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response
from rest_framework.views import APIView

from projects.models import Project
from projects.services import get_membership, require_admin
from projects.views import paginated_response

from .models import Checkpoint, Task
from .serializers import (
    CheckpointCreateSerializer,
    CheckpointSerializer,
    CheckpointUpdateSerializer,
    TaskCommentSerializer,
    TaskCommentWriteSerializer,
    TaskCreateSerializer,
    TaskFilterSerializer,
    TaskSerializer,
    TaskUpdateSerializer,
)
from .services import (
    create_checkpoint,
    create_task,
    get_task_and_membership,
    get_task_for_member,
    update_task,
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