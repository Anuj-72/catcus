from rest_framework import serializers

from .models import User


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ("id", "email", "full_name", "created_at")
        read_only_fields = fields


class RegisterSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=200, trim_whitespace=True)
    email = serializers.EmailField(max_length=320)
    password = serializers.CharField(
        min_length=8,
        max_length=128,
        write_only=True,
        trim_whitespace=False,
    )

    def validate_full_name(self, value: str) -> str:
        value = value.strip()
        if not value:
            raise serializers.ValidationError("full_name must not be blank")
        return value

    def validate_email(self, value: str) -> str:
        return value.strip().lower()

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField(max_length=320)
    password = serializers.CharField(
        min_length=1,
        max_length=128,
        trim_whitespace=False,
    )
    remember = serializers.BooleanField(default=False)

    def validate_email(self, value: str) -> str:
        return value.strip().lower()
