from datetime import timedelta

from django.db import connection
from django.test.utils import CaptureQueriesContext
from django.utils import timezone
from rest_framework import status

from api.testing import BaseAPITestCase
from apps.portfolio.models import Project, Technology

REQUIRED = {
    "short_description": "Resumen",
    "full_description": "Detalle",
    "problem": "Problema",
    "goal": "Objetivo",
    "solution": "Solución",
    "result": "Resultado",
}


def make_project(title="Proyecto", **extra):
    return Project.objects.create(title=title, **{**REQUIRED, **extra})


def make_technology(name="Python", **extra):
    return Technology.objects.create(
        name=name,
        category=extra.pop("category", "language"),
        level=extra.pop("level", "comfortable"),
        **extra,
    )


class ProjectListTests(BaseAPITestCase):
    url = "/api/projects/"

    def titles(self, response):
        return [item["title"] for item in response.data["results"]]

    def test_response_is_paginated(self):
        make_project("Uno")
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(set(response.data), {"count", "next", "previous", "results"})
        self.assertEqual(response.data["count"], 1)

    def test_empty_list_is_ok(self):
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["results"], [])

    def test_inactive_projects_are_hidden(self):
        make_project("Visible")
        make_project("Oculto", active=False)
        self.assertEqual(self.titles(self.client.get(self.url)), ["Visible"])

    def test_list_shows_summary_but_not_case_study(self):
        project = make_project("Uno")
        project.technologies.add(make_technology("Django"))
        item = self.client.get(self.url).data["results"][0]
        self.assertEqual(item["technologies"][0]["name"], "Django")
        self.assertNotIn("problem", item)
        self.assertNotIn("full_description", item)

    def test_filter_by_featured(self):
        make_project("Destacado", featured=True)
        make_project("Normal")
        response = self.client.get(self.url, {"featured": "true"})
        self.assertEqual(self.titles(response), ["Destacado"])

    def test_filter_by_status(self):
        make_project("Terminado", status="completed")
        make_project("En curso", status="in_progress")
        response = self.client.get(self.url, {"status": "in_progress"})
        self.assertEqual(self.titles(response), ["En curso"])

    def test_invalid_status_filter_is_rejected(self):
        response = self.client.get(self.url, {"status": "inventado"})
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_search_matches_title_client_and_description(self):
        make_project("Tienda online")
        make_project("Otro", client="Panadería Sol")
        make_project("Tercero", short_description="Control de inventario")
        search = lambda text: sorted(self.titles(self.client.get(self.url, {"search": text})))
        self.assertEqual(search("tienda"), ["Tienda online"])
        self.assertEqual(search("panadería"), ["Otro"])
        self.assertEqual(search("inventario"), ["Tercero"])
        self.assertEqual(search("no-existe"), [])

    def test_default_order_is_newest_first(self):
        old, new = make_project("Viejo"), make_project("Nuevo")
        now = timezone.now()
        Project.objects.filter(pk=old.pk).update(created_at=now - timedelta(days=2))
        Project.objects.filter(pk=new.pk).update(created_at=now)
        self.assertEqual(self.titles(self.client.get(self.url)), ["Nuevo", "Viejo"])

    def test_ordering_by_title(self):
        make_project("Beta")
        make_project("Alfa")
        response = self.client.get(self.url, {"ordering": "title"})
        self.assertEqual(self.titles(response), ["Alfa", "Beta"])

    def test_page_size_and_navigation(self):
        for number in range(12):
            make_project(f"Proyecto {number:02d}")
        first = self.client.get(self.url, {"page_size": 5})
        self.assertEqual(first.data["count"], 12)
        self.assertEqual(len(first.data["results"]), 5)
        self.assertIsNotNone(first.data["next"])
        last = self.client.get(self.url, {"page_size": 5, "page": 3})
        self.assertEqual(len(last.data["results"]), 2)
        self.assertIsNone(last.data["next"])

    def test_page_out_of_range_is_404(self):
        make_project("Uno")
        response = self.client.get(self.url, {"page": 99})
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_query_count_does_not_grow_with_projects(self):
        def count_queries():
            with CaptureQueriesContext(connection) as queries:
                self.client.get(self.url)
            return len(queries)

        technology = make_technology("Python")
        make_project("Uno").technologies.add(technology)
        baseline = count_queries()
        for number in range(5):
            make_project(f"Extra {number}").technologies.add(technology)
        self.assertEqual(count_queries(), baseline)


class ProjectDetailTests(BaseAPITestCase):
    def test_detail_by_slug_includes_case_study(self):
        project = make_project("Mi Proyecto", impact="Menos errores", repo_url="https://github.com/x/y")
        response = self.client.get(f"/api/projects/{project.slug}/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        for field in ("full_description", "problem", "goal", "solution", "result", "impact", "lessons_learned"):
            self.assertIn(field, response.data)
        self.assertEqual(response.data["impact"], "Menos errores")
        self.assertEqual(response.data["repo_url"], "https://github.com/x/y")

    def test_unknown_slug_is_404(self):
        response = self.client.get("/api/projects/no-existe/")
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_inactive_project_is_404(self):
        project = make_project("Oculto", active=False)
        response = self.client.get(f"/api/projects/{project.slug}/")
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)


class TechnologyListTests(BaseAPITestCase):
    url = "/api/technologies/"

    def test_returns_a_plain_list_without_pagination(self):
        make_technology("Python")
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIsInstance(response.data, list)

    def test_inactive_technologies_are_hidden(self):
        make_technology("Python")
        make_technology("Antigua", active=False)
        names = [item["name"] for item in self.client.get(self.url).data]
        self.assertEqual(names, ["Python"])

    def test_technology_fields(self):
        make_technology("Django", category="framework", level="proficient", color="#092e20")
        item = self.client.get(self.url).data[0]
        self.assertEqual(set(item), {"id", "name", "category", "level", "logo", "color"})
        self.assertEqual(item["category"], "framework")
