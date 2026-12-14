from rest_framework import serializers

from accounts.serializers import UserSerializer

from .models import Project, ProjectMembership


class ProjectSerializer(serializers.ModelSerializer):
    class Meta:
        model = Project
        fields = ("id", "name", "description", "created_at", "updated_at")
        read_only_fields = fields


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