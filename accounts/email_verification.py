import secrets
from datetime import timedelta

from django.contrib.auth.hashers import make_password, check_password
from django.core.mail import send_mail
from django.utils import timezone
from rest_framework.exceptions import ValidationError

from .models import EmailVerificationCode


CODE_EXPIRY_MINUTES = 10
RESEND_COOLDOWN_SECONDS = 60
MAX_CODE_ATTEMPTS = 5


def issue_email_code(user, purpose):
    now = timezone.now()

    recently_sent = EmailVerificationCode.objects.filter(
        user=user,
        purpose=purpose,
        created_at__gte=now - timedelta(seconds=RESEND_COOLDOWN_SECONDS),
    ).exists()

    if recently_sent:
        raise ValidationError(
            {"detail": "Please wait 60 seconds before requesting another code."}
        )

    # Invalidate any previous unused codes for this purpose.
    EmailVerificationCode.objects.filter(
        user=user,
        purpose=purpose,
        is_used=False,
    ).update(is_used=True)

    # Generate a six-digit code, including leading zeroes if necessary.
    code = f"{secrets.randbelow(1_000_000):06d}"

    verification = EmailVerificationCode.objects.create(
        user=user,
        purpose=purpose,
        code_hash=make_password(code),
        expires_at=now + timedelta(minutes=CODE_EXPIRY_MINUTES),
    )

    send_mail(
        subject="Your Contraktor verification code",
        message=(
            f"Your Contraktor verification code is: {code}\n\n"
            "This code expires in 10 minutes and can only be used once.\n"
            "If you did not request this code, you can ignore this email."
        ),
        from_email=None,
        recipient_list=[user.email],
        fail_silently=False,
    )

    return verification


def validate_email_code(user, purpose, submitted_code):
    verification = EmailVerificationCode.objects.filter(
        user=user,
        purpose=purpose,
        is_used=False,
    ).first()

    if verification is None:
        raise ValidationError({"code": "Invalid or expired verification code."})

    if verification.expires_at <= timezone.now():
        verification.is_used = True
        verification.save(update_fields=["is_used"])
        raise ValidationError({"code": "This code has expired. Request a new one."})

    if verification.attempts >= MAX_CODE_ATTEMPTS:
        verification.is_used = True
        verification.save(update_fields=["is_used"])
        raise ValidationError({"code": "Too many incorrect attempts. Request a new code."})

    if not check_password(submitted_code, verification.code_hash):
        verification.attempts += 1

        if verification.attempts >= MAX_CODE_ATTEMPTS:
            verification.is_used = True

        verification.save(update_fields=["attempts", "is_used"])

        raise ValidationError({"code": "Incorrect verification code."})

    return verification