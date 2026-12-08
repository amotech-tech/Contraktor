
from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from .views import (
    CustomerRegistrationView,
    ProviderRegistrationView,
    CustomTokenObtainPairView,
    LogoutView,
    CurrentUserView,
)

from .verification_views import (
    VerifyEmailView,
    ResendVerificationView,
)

from .password_reset_views import (
    PasswordResetRequestView,
    PasswordResetConfirmView,
)


urlpatterns = [
    # Registration
    path(
        "register/customer/",
        CustomerRegistrationView.as_view(),
        name="customer-register",
    ),
    path(
        "register/provider/",
        ProviderRegistrationView.as_view(),
        name="provider-register",
    ),

    # Authentication
    path(
        "login/",
        CustomTokenObtainPairView.as_view(),
        name="login",
    ),
    path(
        "refresh/",
        TokenRefreshView.as_view(),
        name="token-refresh",
    ),
    path(
        "logout/",
        LogoutView.as_view(),
        name="logout",
    ),
    path(
        "me/",
        CurrentUserView.as_view(),
        name="current-user",
    ),

    # Email verification
    path(
        "verify-email/",
        VerifyEmailView.as_view(),
        name="verify-email",
    ),
    path(
        "resend-verification/",
        ResendVerificationView.as_view(),
        name="resend-verification",
    ),

    # Password reset
    path(
        "forgot-password/",
        PasswordResetRequestView.as_view(),
        name="forgot-password",
    ),
    path(
        "reset-password/",
        PasswordResetConfirmView.as_view(),
        name="reset-password",
    ),
]
