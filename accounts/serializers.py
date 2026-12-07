
from rest_framework import serializers
from .models import User

from django.db import transaction

from .email_verification import issue_email_code
from .models import EmailVerificationCode
class BaseRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True,
        min_length=8
    )

    class Meta:
        model = User
        fields = ["id", "email", "password"]

    def validate_email(self, value):
        return value.strip().lower()

    @transaction.atomic
    def create(self, validated_data):
        user = User.objects.create_user(
            email=validated_data["email"],
            password=validated_data["password"],
            role=self.role,
            is_active=False,
        )

        issue_email_code(
            user,
            EmailVerificationCode.Purpose.REGISTRATION,
        )

        return user


class CustomerRegistrationSerializer(BaseRegistrationSerializer):
    role = User.Role.CUSTOMER


class ProviderRegistrationSerializer(BaseRegistrationSerializer):
    role = User.Role.PROVIDER


class UserProfileSerializer(serializers.ModelSerializer):
    profile_picture = serializers.ImageField(
        required=False,
        allow_null=True
    )

    class Meta:
        model = User
        fields = [
            "id",
            "first_name",
            "last_name",
            "email",
            "phone_number",
            "role",
            "date_joined",
            "profile_picture",
        ]

        read_only_fields = [
            "id",
            "email",
            "role",
            "date_joined",
        ]

    def validate_profile_picture(self, value):
        if value and value.size > 5 * 1024 * 1024:
            raise serializers.ValidationError(
                "Profile picture must not exceed 5 MB."
            )

        return value

    def validate_phone_number(self, value):
        return value.strip()
