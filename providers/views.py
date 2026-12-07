
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.exceptions import PermissionDenied
from django.shortcuts import get_object_or_404
from django.db.models import Q, Prefetch
from services.models import ServiceCategory
from .models import ProviderService

from .models import ProviderProfile
from .serializers import (
    ProviderProfileSerializer,
    PublicProviderSerializer,
)
from accounts.models import User


class ProviderProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def check_provider_role(self, request):
        if request.user.role != User.Role.PROVIDER:
            raise PermissionDenied(
                "Only service provider accounts can access this endpoint."
            )

    def get(self, request):
        self.check_provider_role(request)

        profile = get_object_or_404(
            ProviderProfile,
            user=request.user
        )

        serializer = ProviderProfileSerializer(
            profile,
            context={"request": request}
        )
        return Response(serializer.data)

    def post(self, request):
        self.check_provider_role(request)

        if ProviderProfile.objects.filter(user=request.user).exists():
            return Response(
                {"detail": "You already have a provider profile. Use PATCH to update it."},
                status=status.HTTP_400_BAD_REQUEST
            )

        serializer = ProviderProfileSerializer(
            data=request.data,
            context={"request": request}
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()

        return Response(
            serializer.data,
            status=status.HTTP_201_CREATED
        )

    def patch(self, request):
        self.check_provider_role(request)

        profile = get_object_or_404(
            ProviderProfile,
            user=request.user
        )

        serializer = ProviderProfileSerializer(
            profile,
            data=request.data,
            partial=True,
            context={"request": request}
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()

        return Response(serializer.data)

class PublicProviderListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != User.Role.CUSTOMER:
            raise PermissionDenied(
                "Only customers can browse service providers."
            )

        providers = ProviderProfile.objects.filter(
            approval_status=ProviderProfile.ApprovalStatus.APPROVED
        ).prefetch_related(
            Prefetch(
                "services",
                queryset=ProviderService.objects.filter(
                    is_active=True,
                    category__is_active=True
                ).select_related("category")
            )
        )

        category = request.query_params.get("category")
        search = request.query_params.get("q")

        if category:
            providers = providers.filter(
                services__category__slug=category,
                services__is_active=True,
                services__category__is_active=True
            )

        if search:
            providers = providers.filter(
                Q(business_name__icontains=search)
                | Q(bio__icontains=search)
                | Q(service_areas__icontains=search)
                | Q(services__category__name__icontains=search)
            )

        providers = providers.distinct().order_by("business_name")

        serializer = PublicProviderSerializer(
            providers,
            many=True,
            context={"request": request}
        )

        return Response(serializer.data)
