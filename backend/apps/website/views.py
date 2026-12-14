
from django.shortcuts import render, get_object_or_404

from apps.portfolio.models import Project


def home(request):
    return render(request, "website/home.html")


def project_detail(request, slug):
    project = get_object_or_404(
        Project.objects.prefetch_related("technologies"),
        slug=slug,
        active=True,
    )

    return render(
        request,
        "website/project_detail.html",
        {"project": project},
    )
