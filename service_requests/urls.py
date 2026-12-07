
from django.urls import path

from .views import (
    ServiceRequestListCreateView,
    ServiceRequestDetailView,
    ProviderRequestActionView,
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
]
