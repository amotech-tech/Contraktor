
from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.exceptions import PermissionDenied, ValidationError

from accounts.models import User
from providers.models import ProviderProfile, ProviderService

from django.db import transaction
from django.shortcuts import get_object_or_404

from rest_framework.views import APIView

from .models import ServiceRequest, Quotation

from django.utils import timezone

from .serializers import (
    ServiceRequestSerializer,
    QuotationSerializer,
)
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

        # A customer must accept a quotation before work can be accepted
        # or started.
        if new_status in [
            ServiceRequest.Status.ACCEPTED,
            ServiceRequest.Status.IN_PROGRESS,
        ]:
            accepted_quote_exists = Quotation.objects.filter(
                service_request=service_request,
                status=Quotation.Status.ACCEPTED
            ).exists()

            if not accepted_quote_exists:
                raise ValidationError({
                    "quotation": (
                        "The customer must accept a quotation "
                        "before you can accept or start this job."
                    )
                })

        service_request.status = new_status
        service_request.provider_response = response_message
        service_request.save()

        return Response(
            self.get_serializer(service_request).data,
            status=status.HTTP_200_OK
        )

class ProviderSubmitQuotationView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, request_id):
        if request.user.role != User.Role.PROVIDER:
            raise PermissionDenied(
                "Only providers can submit quotations."
            )

        try:
            profile = request.user.provider_profile
        except ProviderProfile.DoesNotExist:
            raise PermissionDenied(
                "You must have a provider profile to submit a quotation."
            )

        if profile.approval_status != ProviderProfile.ApprovalStatus.APPROVED:
            raise PermissionDenied(
                "Your provider profile must be approved to submit quotations."
            )

        with transaction.atomic():
            service_request = get_object_or_404(
                ServiceRequest.objects.select_for_update(),
                pk=request_id,
                provider=profile
            )

            if service_request.status != ServiceRequest.Status.PENDING:
                raise ValidationError(
                    "A quotation can only be submitted for a pending request."
                )

            outstanding_quote = Quotation.objects.filter(
                service_request=service_request,
                status=Quotation.Status.SUBMITTED
            ).exists()

            if outstanding_quote:
                raise ValidationError(
                    "There is already a quotation awaiting the customer's decision."
                )

            serializer = QuotationSerializer(data=request.data)
            serializer.is_valid(raise_exception=True)

            quotation = serializer.save(
                service_request=service_request,
                provider=profile
            )

        return Response(
            QuotationSerializer(quotation).data,
            status=status.HTTP_201_CREATED
        )



class CustomerQuotationDecisionView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, quotation_id):
        if request.user.role != User.Role.CUSTOMER:
            raise PermissionDenied(
                "Only customers can respond to quotations."
            )

        decision = request.data.get("status")

        if decision not in [
            Quotation.Status.ACCEPTED,
            Quotation.Status.REJECTED
        ]:
            raise ValidationError({
                "status": "Choose either ACCEPTED or REJECTED."
            })

        with transaction.atomic():
            # Lock the service request so simultaneous decisions
            # for the same request are handled safely.
            service_request = get_object_or_404(
                ServiceRequest.objects.select_for_update(),
                pk=Quotation.objects.filter(
                    pk=quotation_id,
                    service_request__customer=request.user
                ).values_list("service_request_id", flat=True).first(),
                customer=request.user
            )

            quotation = get_object_or_404(
                Quotation.objects.select_for_update(),
                pk=quotation_id,
                service_request=service_request
            )

            if quotation.status != Quotation.Status.SUBMITTED:
                raise ValidationError(
                    "This quotation has already been responded to."
                )

            if decision == Quotation.Status.ACCEPTED:
                already_accepted = Quotation.objects.filter(
                    service_request=service_request,
                    status=Quotation.Status.ACCEPTED
                ).exclude(pk=quotation.pk).exists()

                if already_accepted:
                    raise ValidationError(
                        "This service request already has an accepted quotation."
                    )

            quotation.status = decision
            quotation.responded_at = timezone.now()
            quotation.save(
                update_fields=["status", "responded_at"]
            )

            if decision == Quotation.Status.ACCEPTED:
                Quotation.objects.filter(
                    service_request=service_request,
                    status=Quotation.Status.SUBMITTED
                ).exclude(
                    pk=quotation.pk
                ).update(
                    status=Quotation.Status.SUPERSEDED,
                    responded_at=timezone.now()
                )

        return Response(
            QuotationSerializer(quotation).data,
            status=status.HTTP_200_OK
        )
