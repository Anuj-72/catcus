from rest_framework import serializers

from accounts.serializers import UserSerializer

from .models import Checkpoint, Task, TaskComment


class TaskSerializer(serializers.ModelSerializer):
    assignee = UserSerializer(read_only=True)
    issuer = UserSerializer(read_only=True, source="created_by")
    source_tr_id = serializers.SerializerMethodField()
    checkpoints_total = serializers.SerializerMethodField()
    checkpoints_complete = serializers.SerializerMethodField()

    class Meta:
        model = Task
        fields = (
            "id",
            "project_id",
            "title",
            "description",
            "status",
            "assignee",
            "issuer",
            "source_tr_id",
            "checkpoints_complete",
            "checkpoints_total",
            "created_at",
            "updated_at",
        )
        read_only_fields = fields

    def get_source_tr_id(self, task):
        return None

    def get_checkpoints_total(self, task):
        return len(task.checkpoints.all())

    def get_checkpoints_complete(self, task):
        return sum(1 for checkpoint in task.checkpoints.all() if checkpoint.is_complete)


class TaskCreateSerializer(serializers.Serializer):
    title = serializers.CharField(max_length=200, trim_whitespace=True)
    description = serializers.CharField(required=False, allow_blank=True, default="")
    assignee_id = serializers.UUIDField(required=False, allow_null=True, default=None)


class TaskUpdateSerializer(serializers.Serializer):
    title = serializers.CharField(max_length=200, trim_whitespace=True, required=False)
    description = serializers.CharField(required=False, allow_blank=True)
    assignee_id = serializers.UUIDField(required=False, allow_null=True)
    status = serializers.ChoiceField(choices=Task.Status.choices, required=False)


class TaskFilterSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=Task.Status.choices, required=False)
    assignee_id = serializers.UUIDField(required=False)
    unassigned = serializers.BooleanField(required=False)


class TaskCommentSerializer(serializers.ModelSerializer):
    author = UserSerializer(read_only=True)

    class Meta:
        model = TaskComment
        fields = ("id", "task_id", "author", "body", "created_at")
        read_only_fields = fields


class TaskCommentWriteSerializer(serializers.Serializer):
    body = serializers.CharField(trim_whitespace=True)


class CheckpointSerializer(serializers.ModelSerializer):
    class Meta:
        model = Checkpoint
        fields = ("id", "task_id", "title", "is_complete", "position")
        read_only_fields = fields


class CheckpointCreateSerializer(serializers.Serializer):
    title = serializers.CharField(max_length=200, trim_whitespace=True)


class CheckpointUpdateSerializer(serializers.Serializer):
    title = serializers.CharField(max_length=200, trim_whitespace=True, required=False)
    is_complete = serializers.BooleanField(required=False)