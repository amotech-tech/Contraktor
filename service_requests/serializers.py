
from rest_framework import serializers
from .models import ServiceRequest


class ServiceRequestSerializer(serializers.ModelSerializer):

    provider_name = serializers.CharField(
        source="provider.business_name",
        read_only=True
    )

    category_name = serializers.CharField(
        source="category.name",
        read_only=True
    )

    customer_email = serializers.EmailField(
        source="customer.email",
        read_only=True
    )

    class Meta:
        model = ServiceRequest

        fields = [
            "id",
            "customer",
            "customer_email",
            "provider",
            "provider_name",
            "category",
            "category_name",
            "description",
            "service_location",
            "contact_phone",
            "preferred_date",
            "status",
            "provider_response",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "customer",
            "customer_email",
            "provider_name",
            "category_name",
            "status",
            "provider_response",
            "created_at",
            "updated_at",
        ]
