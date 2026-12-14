from rest_framework import serializers

from accounts.serializers import UserSerializer

from .models import Project, ProjectMembership


class ProjectSerializer(serializers.ModelSerializer):
    """The caller's own role is included so the UI can gate Admin controls."""

    role = serializers.SerializerMethodField()

    class Meta:
        model = Project
        fields = ("id", "name", "description", "role", "created_at", "updated_at")
        read_only_fields = fields

    def get_role(self, obj) -> str:
        # shortcut: one membership query per row; annotate if lists grow.
        return obj.memberships.get(user=self.context["request"].user).role


class ProjectWriteSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=200, trim_whitespace=True)
    description = serializers.CharField(
        required=False, allow_blank=True, default=""
    )

    def validate_name(self, value: str) -> str:
        value = value.strip()
        if not value:
            raise serializers.ValidationError("name must not be blank")
        return value


class MembershipSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)

    class Meta:
        model = ProjectMembership
        fields = ("id", "project_id", "user", "role", "joined_at")
        read_only_fields = fields


class MemberAddSerializer(serializers.Serializer):
    email = serializers.EmailField(max_length=320)

    def validate_email(self, value: str) -> str:
        return value.strip().lower()


class ProjectDeleteSerializer(serializers.Serializer):
    confirm_name = serializers.CharField()