from django.test import TestCase

from .models import Project

REQUIRED = {
    "short_description": "Resumen",
    "full_description": "Detalle",
    "problem": "Problema",
    "goal": "Objetivo",
    "solution": "Solución",
    "result": "Resultado",
}


def make_project(title, **extra):
    return Project.objects.create(title=title, **REQUIRED, **extra)


class ProjectSlugTests(TestCase):
    def test_slug_is_generated_from_title(self):
        self.assertEqual(make_project("Mi Proyecto Web").slug, "mi-proyecto-web")

    def test_explicit_slug_is_respected(self):
        self.assertEqual(make_project("Mi Proyecto", slug="personalizado").slug, "personalizado")

    def test_duplicate_titles_get_unique_slugs(self):
        slugs = [make_project("Mi Proyecto").slug for _ in range(3)]
        self.assertEqual(slugs, ["mi-proyecto", "mi-proyecto-2", "mi-proyecto-3"])

    def test_long_title_fits_the_slug_field(self):
        title = "Plataforma web de gestión de pedidos y control de ventas para pequeños comercios"
        project = make_project(title)
        max_length = Project._meta.get_field("slug").max_length
        self.assertLessEqual(len(project.slug), max_length)
        self.assertTrue(project.slug.startswith("plataforma-web-de-gestion"))

    def test_long_duplicate_titles_stay_unique_and_within_limit(self):
        title = "Plataforma web de gestión de pedidos y control de ventas para pequeños comercios"
        first, second = make_project(title), make_project(title)
        self.assertNotEqual(first.slug, second.slug)
        self.assertLessEqual(len(second.slug), Project._meta.get_field("slug").max_length)

    def test_title_without_letters_still_gets_a_slug(self):
        self.assertEqual(make_project("¡¡¡").slug, "proyecto")

    def test_saving_again_keeps_the_same_slug(self):
        project = make_project("Mi Proyecto")
        project.title = "Otro título"
        project.save()
        self.assertEqual(project.slug, "mi-proyecto")
