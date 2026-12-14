from rest_framework import serializers

from apps.portfolio.models import Technology
from apps.services.models import Category, Feature, Service


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = "__all__"


class FeatureSerializer(serializers.ModelSerializer):
    class Meta:
        model = Feature
        fields = "__all__"


class ServiceTechnologySerializer(serializers.ModelSerializer):
    class Meta:
        model = Technology
        fields = ["id", "name", "category"]


class ServiceSerializer(serializers.ModelSerializer):
    category = CategorySerializer(read_only=True)
    features = FeatureSerializer(many=True, read_only=True)
    # Solo se muestran tecnologías activas: el filtro se aplica en la vista
    # con Prefetch, para no lanzar una consulta extra por cada servicio.
    technologies = ServiceTechnologySerializer(many=True, read_only=True)

    class Meta:
        model = Service
        fields = "__all__"
