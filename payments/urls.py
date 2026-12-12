
from django.urls import path
from .views import (
    InitiateServicePaymentView,
    PaymentStatusView,
    mpesa_callback,
)

urlpatterns = [
    path(
        "service/<int:request_id>/initiate/",
        InitiateServicePaymentView.as_view(),
        name="initiate-service-payment",
    ),
    path(
        "<int:payment_id>/status/",
        PaymentStatusView.as_view(),
        name="payment-status",
    ),
    path(
        "callback/",
        mpesa_callback,
        name="mpesa-callback",
    ),
]