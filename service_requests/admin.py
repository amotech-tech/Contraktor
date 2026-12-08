
from django.contrib import admin
from .models import ServiceRequest, Quotation


@admin.register(ServiceRequest)
class ServiceRequestAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "customer",
        "provider",
        "category",
        "status",
        "preferred_date",
        "created_at",
    )

    list_filter = (
        "status",
        "category",
        "created_at",
    )

    search_fields = (
        "customer__email",
        "provider__business_name",
        "description",
        "service_location",
        "contact_phone",
    )

    readonly_fields = (
        "created_at",
        "updated_at",
    )

    ordering = ("-created_at",)


@admin.register(Quotation)
class QuotationAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "service_request",
        "provider",
        "amount",
        "status",
        "submitted_at",
        "responded_at",
    )

    list_filter = (
        "status",
        "submitted_at",
        "responded_at",
    )

    search_fields = (
        "service_request__customer__email",
        "provider__business_name",
        "description",
    )

    readonly_fields = (
        "submitted_at",
        "responded_at",
    )

    ordering = ("-submitted_at",)
