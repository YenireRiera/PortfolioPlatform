from rest_framework import serializers
from apps.portfolio.models import Technology, Project


class TechnologySerializer(serializers.ModelSerializer):
    class Meta:
        model = Technology
        fields = ["id", "name", "category", "level", "logo", "color"]


class ProjectListSerializer(serializers.ModelSerializer):
    technologies = TechnologySerializer(many=True, read_only=True)

    class Meta:
        model = Project
        fields = [
            "id", "title", "slug", "client", "main_image",
            "short_description", "technologies", "status",
            "featured", "created_at",
        ]


class ProjectDetailSerializer(ProjectListSerializer):
    class Meta(ProjectListSerializer.Meta):
        fields = ProjectListSerializer.Meta.fields + [
            "full_description", "problem", "goal", "solution",
            "result", "impact", "lessons_learned",
            "repo_url", "demo_url",
        ]