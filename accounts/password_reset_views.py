
from django.contrib.auth import get_user_model
from django.contrib.auth.hashers import check_password
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from django.db import transaction
from django.utils import timezone

from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from .email_verification import issue_email_code
from .models import EmailVerificationCode
from .password_reset_serializers import (
    PasswordResetRequestSerializer,
    PasswordResetConfirmSerializer,
)

User = get_user_model()


class PasswordResetRequestView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = PasswordResetRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        email = serializer.validated_data["email"]

        user = User.objects.filter(
            email=email,
            role__in=[
                User.Role.CUSTOMER,
                User.Role.PROVIDER,
            ],
            is_active=True,
        ).first()

        # Do not reveal whether an account exists.
        if user is not None:
            try:
                issue_email_code(
                    user,
                    EmailVerificationCode.Purpose.PASSWORD_RESET,
                )
            except Exception:
                # Keep the response generic, including during cooldown.
                pass

        return Response(
            {
                "detail": (
                    "If an eligible account exists for this email, "
                    "a password-reset code has been sent."
                )
            },
            status=status.HTTP_200_OK,
        )


class PasswordResetConfirmView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = PasswordResetConfirmSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        email = serializer.validated_data["email"]
        submitted_code = serializer.validated_data["code"]
        new_password = serializer.validated_data["new_password"]

        with transaction.atomic():

            user = User.objects.select_for_update().filter(
                email=email,
                role__in=[
                    User.Role.CUSTOMER,
                    User.Role.PROVIDER,
                ],
                is_active=True,
            ).first()

            if user is None:
                return Response(
                    {"code": "Invalid or expired verification code."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            verification = (
                EmailVerificationCode.objects.select_for_update()
                .filter(
                    user=user,
                    purpose=EmailVerificationCode.Purpose.PASSWORD_RESET,
                    is_used=False,
                )
                .first()
            )

            if verification is None:
                return Response(
                    {"code": "Invalid or expired verification code."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            if verification.expires_at <= timezone.now():
                verification.is_used = True
                verification.save(update_fields=["is_used"])

                return Response(
                    {"code": "This code has expired. Request a new one."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            if verification.attempts >= 5:
                verification.is_used = True
                verification.save(update_fields=["is_used"])

                return Response(
                    {
                        "code": (
                            "Too many incorrect attempts. "
                            "Request a new code."
                        )
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )

            if not check_password(
                submitted_code,
                verification.code_hash,
            ):
                verification.attempts += 1

                if verification.attempts >= 5:
                    verification.is_used = True

                verification.save(
                    update_fields=["attempts", "is_used"]
                )

                return Response(
                    {"code": "Incorrect verification code."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            # Apply Django's configured password-strength validators.
            try:
                validate_password(new_password, user=user)
            except DjangoValidationError as error:
                return Response(
                    {"new_password": error.messages},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            # Change the password and consume the code together.
            user.set_password(new_password)
            user.save(update_fields=["password"])

            verification.is_used = True
            verification.save(update_fields=["is_used"])

        return Response(
            {
                "detail": (
                    "Your password has been reset successfully. "
                    "You can now log in using your new password."
                )
            },
            status=status.HTTP_200_OK,
        )
