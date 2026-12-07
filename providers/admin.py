
from django.contrib import admin
from django.utils import timezone

from .models import ProviderProfile, ProviderService


class ProviderServiceInline(admin.TabularInline):
    model = ProviderService
    extra = 1


@admin.register(ProviderProfile)
class ProviderProfileAdmin(admin.ModelAdmin):

    list_display = (
        "business_name",
        "user",
        "phone_number",
        "service_areas",
        "approval_status",
        "reviewed_by",
        "reviewed_at",
    )

    list_filter = (
        "approval_status",
        "service_areas",
    )

    search_fields = (
        "business_name",
        "user__email",
        "phone_number",
    )

    readonly_fields = (
        "reviewed_by",
        "reviewed_at",
        "created_at",
        "updated_at",
    )

    inlines = [ProviderServiceInline]

    actions = [
        "approve_providers",
        "reject_providers",
        "suspend_providers",
    ]

    @admin.action(description="Approve selected providers")
    def approve_providers(self, request, queryset):
        for provider in queryset:
            provider.approval_status = (
                ProviderProfile.ApprovalStatus.APPROVED
            )
            provider.rejection_reason = ""
            provider.reviewed_by = request.user
            provider.reviewed_at = timezone.now()
            provider.save()

    @admin.action(description="Reject selected providers")
    def reject_providers(self, request, queryset):
        for provider in queryset:
            provider.approval_status = (
                ProviderProfile.ApprovalStatus.REJECTED
            )
            provider.reviewed_by = request.user
            provider.reviewed_at = timezone.now()
            provider.save()

    @admin.action(description="Suspend selected providers")
    def suspend_providers(self, request, queryset):
        for provider in queryset:
            provider.approval_status = (
                ProviderProfile.ApprovalStatus.SUSPENDED
            )
            provider.reviewed_by = request.user
            provider.reviewed_at = timezone.now()
            provider.save()


@admin.register(ProviderService)
class ProviderServiceAdmin(admin.ModelAdmin):

    list_display = (
        "provider",
        "category",
        "is_active",
    )

    list_filter = (
        "category",
        "is_active",
    )
