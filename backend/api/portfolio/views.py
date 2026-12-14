
from rest_framework import generics, filters
from django_filters.rest_framework import DjangoFilterBackend
from apps.portfolio.models import Project, Technology
from .serializers import (
    ProjectListSerializer,
    ProjectDetailSerializer,
    TechnologySerializer,
)


class TechnologyListAPIView(generics.ListAPIView):
    queryset = Technology.objects.filter(active=True)
    serializer_class = TechnologySerializer
    pagination_class = None

class ProjectListAPIView(generics.ListAPIView):
    queryset = (
        Project.objects
        .filter(active=True)
        .prefetch_related("technologies")
    )
    serializer_class = ProjectListSerializer

    filter_backends = [
        DjangoFilterBackend,
        filters.SearchFilter,
        filters.OrderingFilter,
    ]
    filterset_fields = ["featured", "status"]

    search_fields = [
        "title",
        "client",
        "short_description",
    ]

    ordering_fields = [
        "created_at",
        "title",
    ]

    ordering = [
        "-created_at",
    ]


class ProjectDetailAPIView(generics.RetrieveAPIView):
    queryset = (
        Project.objects
        .filter(active=True)
        .prefetch_related("technologies")
    )
    serializer_class = ProjectDetailSerializer
    lookup_field = "slug"
