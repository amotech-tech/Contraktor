
from rest_framework import generics
from rest_framework.permissions import AllowAny

from .models import ServiceCategory
from .serializers import ServiceCategorySerializer


class ServiceCategoryListView(generics.ListAPIView):
    serializer_class = ServiceCategorySerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        return ServiceCategory.objects.filter(
            is_active=True
        ).order_by("sort_order", "name")
