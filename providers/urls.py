
from django.urls import path
from .views import ProviderProfileView, PublicProviderListView

urlpatterns = [
    path(
        "profile/",
        ProviderProfileView.as_view(),
        name="provider-profile"
    ),
    path(
        "",
        PublicProviderListView.as_view(),
        name="provider-list"
    ),
]
