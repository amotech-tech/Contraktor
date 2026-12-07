from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from .email_verification import (
    issue_email_code,
    validate_email_code,
)
from .models import EmailVerificationCode
from .verification_serializers import (
    VerifyEmailSerializer,
    ResendVerificationSerializer,
)

User = get_user_model()


class VerifyEmailView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = VerifyEmailSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        email = serializer.validated_data["email"]
        code = serializer.validated_data["code"]

        user = User.objects.filter(
            email=email,
            role__in=[
                User.Role.CUSTOMER,
                User.Role.PROVIDER,
            ],
        ).first()

        if user is None:
            return Response(
                {"detail": "Invalid email or verification code."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if user.is_active:
            return Response(
                {"detail": "This email address is already verified."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        verification = validate_email_code(
            user,
            EmailVerificationCode.Purpose.REGISTRATION,
            code,
        )

        user.is_active = True
        user.save(update_fields=["is_active"])

        verification.is_used = True
        verification.save(update_fields=["is_used"])

        return Response(
            {"detail": "Email verified successfully. You can now log in."},
            status=status.HTTP_200_OK,
        )


class ResendVerificationView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = ResendVerificationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        email = serializer.validated_data["email"]

        user = User.objects.filter(
            email=email,
            role__in=[
                User.Role.CUSTOMER,
                User.Role.PROVIDER,
            ],
            is_active=False,
        ).first()

        # Avoid revealing whether an account exists.
        if user is not None:
            issue_email_code(
                user,
                EmailVerificationCode.Purpose.REGISTRATION,
            )

        return Response(
            {
                "detail": (
                    "If an unverified account exists for this email, "
                    "a verification code has been sent."
                )
            },
            status=status.HTTP_200_OK,
        )