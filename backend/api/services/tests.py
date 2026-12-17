from django.db import connection
from django.test.utils import CaptureQueriesContext
from rest_framework import status

from api.testing import BaseAPITestCase
from apps.portfolio.models import Technology
from apps.services.models import Category, Feature, Service


def make_category(name="Desarrollo web", **extra):
    return Category.objects.create(name=name, slug=extra.pop("slug", name.lower().replace(" ", "-")), **extra)


def make_service(category, name="Aplicaciones web", **extra):
    return Service.objects.create(
        category=category,
        name=name,
        slug=extra.pop("slug", name.lower().replace(" ", "-")),
        short_description=extra.pop("short_description", "Resumen"),
        description=extra.pop("description", "Detalle"),
        **extra,
    )


class ServiceListTests(BaseAPITestCase):
    url = "/api/services/"

    def setUp(self):
        self.category = make_category()

    def names(self, response):
        return [item["name"] for item in response.data["results"]]

    def test_response_is_paginated(self):
        make_service(self.category)
        response = self.client.get(self.url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(set(response.data), {"count", "next", "previous", "results"})

    def test_inactive_services_are_hidden(self):
        make_service(self.category, "Visible")
        make_service(self.category, "Oculto", active=False)
        self.assertEqual(self.names(self.client.get(self.url)), ["Visible"])

    def test_default_order_is_alphabetical(self):
        make_service(self.category, "Zeta")
        make_service(self.category, "Alfa")
        self.assertEqual(self.names(self.client.get(self.url)), ["Alfa", "Zeta"])

    def test_search_matches_name_and_description(self):
        make_service(self.category, "Páginas web", description="Sitios corporativos")
        make_service(self.category, "Automatización", description="Procesos con Python")
        search = lambda text: self.names(self.client.get(self.url, {"search": text}))
        self.assertEqual(search("páginas"), ["Páginas web"])
        self.assertEqual(search("python"), ["Automatización"])
        self.assertEqual(search("no-existe"), [])

    def test_service_includes_category_features_and_technologies(self):
        service = make_service(self.category)
        service.features.add(Feature.objects.create(name="Diseño responsive"))
        service.technologies.add(Technology.objects.create(name="Django", category="framework", level="proficient"))
        item = self.client.get(self.url).data["results"][0]
        self.assertEqual(item["category"]["name"], "Desarrollo web")
        self.assertEqual(item["features"][0]["name"], "Diseño responsive")
        self.assertEqual(item["technologies"][0]["name"], "Django")
        self.assertEqual(set(item["technologies"][0]), {"id", "name", "category"})

    def test_inactive_technologies_are_not_listed_in_a_service(self):
        service = make_service(self.category)
        service.technologies.add(
            Technology.objects.create(name="Activa", category="tool", level="comfortable"),
            Technology.objects.create(name="Retirada", category="tool", level="comfortable", active=False),
        )
        names = [tech["name"] for tech in self.client.get(self.url).data["results"][0]["technologies"]]
        self.assertEqual(names, ["Activa"])

    def test_large_page_size_is_accepted(self):
        make_service(self.category)
        response = self.client.get(self.url, {"page_size": 50})
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_query_count_does_not_grow_with_services(self):
        feature = Feature.objects.create(name="Soporte")
        technology = Technology.objects.create(name="Python", category="language", level="comfortable")

        def add_service(name):
            service = make_service(self.category, name)
            service.features.add(feature)
            service.technologies.add(technology)

        def count_queries():
            with CaptureQueriesContext(connection) as queries:
                self.client.get(self.url)
            return len(queries)

        add_service("Primero")
        baseline = count_queries()
        for number in range(5):
            add_service(f"Extra {number}")
        self.assertEqual(count_queries(), baseline)


class CategoryAndFeatureTests(BaseAPITestCase):
    def test_only_active_categories_are_listed(self):
        make_category("Visible")
        make_category("Oculta", active=False)
        response = self.client.get("/api/services/categories/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual([item["name"] for item in response.data["results"]], ["Visible"])

    def test_features_are_listed(self):
        Feature.objects.create(name="Soporte")
        response = self.client.get("/api/services/features/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual([item["name"] for item in response.data["results"]], ["Soporte"])
