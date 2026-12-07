
from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.exceptions import PermissionDenied, ValidationError

from accounts.models import User
from providers.models import ProviderProfile, ProviderService
from .models import ServiceRequest
from .serializers import ServiceRequestSerializer


class ServiceRequestListCreateView(generics.ListCreateAPIView):
    serializer_class = ServiceRequestSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user

        if user.role == User.Role.CUSTOMER:
            return ServiceRequest.objects.filter(
                customer=user
            ).select_related(
                "customer", "provider", "category"
            )

        if user.role == User.Role.PROVIDER:
            try:
                profile = user.provider_profile
            except ProviderProfile.DoesNotExist:
                return ServiceRequest.objects.none()

            return ServiceRequest.objects.filter(
                provider=profile
            ).select_related(
                "customer", "provider", "category"
            )

        return ServiceRequest.objects.none()

    def perform_create(self, serializer):
        user = self.request.user

        if user.role != User.Role.CUSTOMER:
            raise PermissionDenied(
                "Only customers can submit service requests."
            )

        provider_id = self.request.data.get("provider")
        category_id = self.request.data.get("category")

        try:
            provider = ProviderProfile.objects.get(
                id=provider_id,
                approval_status=ProviderProfile.ApprovalStatus.APPROVED
            )
        except (ProviderProfile.DoesNotExist, ValueError, TypeError):
            raise ValidationError({
                "provider": "The selected provider is unavailable."
            })

        if not ProviderService.objects.filter(
            provider=provider,
            category_id=category_id,
            is_active=True,
            category__is_active=True
        ).exists():
            raise ValidationError({
                "category": "This provider does not offer the selected service."
            })

        serializer.save(
            customer=user,
            provider=provider
        )


class ServiceRequestDetailView(generics.RetrieveAPIView):
    serializer_class = ServiceRequestSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user

        if user.role == User.Role.CUSTOMER:
            return ServiceRequest.objects.filter(customer=user)

        if user.role == User.Role.PROVIDER:
            try:
                profile = user.provider_profile
            except ProviderProfile.DoesNotExist:
                return ServiceRequest.objects.none()

            return ServiceRequest.objects.filter(provider=profile)

        return ServiceRequest.objects.none()


class ProviderRequestActionView(generics.UpdateAPIView):
    serializer_class = ServiceRequestSerializer
    permission_classes = [IsAuthenticated]
    http_method_names = ["patch", "options", "head"]

    def get_queryset(self):
        user = self.request.user

        if user.role != User.Role.PROVIDER:
            return ServiceRequest.objects.none()

        try:
            profile = user.provider_profile
        except ProviderProfile.DoesNotExist:
            return ServiceRequest.objects.none()

        return ServiceRequest.objects.filter(provider=profile)

    def update(self, request, *args, **kwargs):
        service_request = self.get_object()

        new_status = request.data.get("status")
        response_message = request.data.get("provider_response", "")

        allowed_transitions = {
            ServiceRequest.Status.PENDING: [
                ServiceRequest.Status.ACCEPTED,
                ServiceRequest.Status.DECLINED,
            ],
            ServiceRequest.Status.ACCEPTED: [
                ServiceRequest.Status.IN_PROGRESS,
                ServiceRequest.Status.CANCELLED,
            ],
            ServiceRequest.Status.IN_PROGRESS: [
                ServiceRequest.Status.COMPLETED,
                ServiceRequest.Status.CANCELLED,
            ],
        }

        if new_status not in allowed_transitions.get(
            service_request.status, []
        ):
            raise ValidationError({
                "status": "This status change is not permitted."
            })

        service_request.status = new_status
        service_request.provider_response = response_message
        service_request.save()

        return Response(
            self.get_serializer(service_request).data,
            status=status.HTTP_200_OK
        )
