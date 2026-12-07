
from django.db import transaction
from rest_framework import serializers

from .models import ProviderProfile, ProviderService
from services.models import ServiceCategory


class ProviderServiceSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(
        source="category.name",
        read_only=True
    )
    category_slug = serializers.CharField(
        source="category.slug",
        read_only=True
    )

    class Meta:
        model = ProviderService
        fields = [
            "id",
            "category",
            "category_name",
            "category_slug",
            "service_description",
            "is_active",
        ]
        read_only_fields = fields


class ProviderProfileSerializer(serializers.ModelSerializer):
    services = ProviderServiceSerializer(many=True, read_only=True)
    profile_picture = serializers.ImageField(
        source="user.profile_picture",
        read_only=True
    )

    service_categories = serializers.PrimaryKeyRelatedField(
        many=True,
        queryset=ServiceCategory.objects.filter(is_active=True),
        write_only=True,
        required=True,
        allow_empty=False,
    )

    class Meta:
        model = ProviderProfile
        fields = [
            "id",
            "business_name",
            "phone_number",
            "bio",
            "service_areas",
            "years_experience",
            "services",
            "service_categories",
            "created_at",
            "updated_at",
            "profile_picture",
        ]
        read_only_fields = [
            "id",
            "services",
            "created_at",
            "updated_at",
        ]

    def validate_service_categories(self, categories):
        category_ids = [category.id for category in categories]

        if len(category_ids) != len(set(category_ids)):
            raise serializers.ValidationError(
                "You cannot select the same category more than once."
            )

        return categories

    @transaction.atomic
    def create(self, validated_data):
        categories = validated_data.pop("service_categories")

        profile = ProviderProfile.objects.create(
            user=self.context["request"].user,
            **validated_data
        )

        ProviderService.objects.bulk_create([
            ProviderService(
                provider=profile,
                category=category
            )
            for category in categories
        ])

        return profile


    @transaction.atomic
    def update(self, instance, validated_data):
        categories = validated_data.pop(
            "service_categories",
            None
        )

        for field, value in validated_data.items():
            setattr(instance, field, value)

        instance.save()

        if categories is not None:
            selected_ids = {category.id for category in categories}

            # Remove services the provider has deselected.
            instance.services.exclude(
                category_id__in=selected_ids
            ).delete()

            # Preserve existing services and create only new selections.
            existing_ids = set(
                instance.services.values_list(
                    "category_id",
                    flat=True
                )
            )

            new_services = [
                ProviderService(
                    provider=instance,
                    category=category
                )
                for category in categories
                if category.id not in existing_ids
            ]

            ProviderService.objects.bulk_create(new_services)

        return instance


class PublicProviderSerializer(serializers.ModelSerializer):
    services = ProviderServiceSerializer(many=True, read_only=True)
    profile_picture = serializers.ImageField(
        source="user.profile_picture",
        read_only=True
    )

    class Meta:
        model = ProviderProfile
        fields = [
            "id",
            "business_name",
            "phone_number",
            "bio",
            "service_areas",
            "years_experience",
            "profile_picture",
            "services",
        ]
