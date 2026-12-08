
from django.urls import path

from .views import (
    ServiceRequestListCreateView,
    ServiceRequestDetailView,
    ProviderRequestActionView,
    ProviderSubmitQuotationView,
    CustomerQuotationDecisionView,
)

urlpatterns = [
    path(
        "",
        ServiceRequestListCreateView.as_view(),
        name="service-request-list-create"
    ),
    path(
        "<int:pk>/",
        ServiceRequestDetailView.as_view(),
        name="service-request-detail"
    ),
    path(
        "<int:pk>/action/",
        ProviderRequestActionView.as_view(),
        name="provider-request-action"
    ),
    path(
        "<int:request_id>/quotations/",
        ProviderSubmitQuotationView.as_view(),
        name="provider-submit-quotation"
    ),
    path(
        "quotations/<int:quotation_id>/decision/",
        CustomerQuotationDecisionView.as_view(),
        name="customer-quotation-decision"
    ),
]
