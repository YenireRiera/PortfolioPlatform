
from django.urls import path
from . import views

app_name = "website"

urlpatterns = [
    path("", views.home, name="home"),
    path(
        "proyectos/<slug:slug>/",
        views.project_detail,
        name="project-detail",
    ),
]
