
from rest_framework import serializers

from .models import ServiceRequest, Quotation


class QuotationSerializer(serializers.ModelSerializer):

    provider_name = serializers.CharField(
        source="provider.business_name",
        read_only=True
    )

    class Meta:
        model = Quotation

        fields = [
            "id",
            "service_request",
            "provider",
            "provider_name",
            "amount",
            "description",
            "status",
            "submitted_at",
            "responded_at",
        ]

        read_only_fields = [
            "id",
            "service_request",
            "provider",
            "provider_name",
            "status",
            "submitted_at",
            "responded_at",
        ]

    def validate_amount(self, value):
        if value <= 0:
            raise serializers.ValidationError(
                "The quotation amount must be greater than zero."
            )
        return value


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

    quotations = QuotationSerializer(
        many=True,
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
            "quotations",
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
            "quotations",
            "created_at",
            "updated_at",
        ]
