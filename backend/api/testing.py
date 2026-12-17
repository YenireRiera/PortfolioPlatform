from django.test import override_settings
from rest_framework.test import APITestCase

# El límite de peticiones (throttling) guarda su contador en la caché. Con una caché
# real, ese contador se comparte entre tests y termina devolviendo 429 sin motivo.
# Aquí se usa una caché que no guarda nada; los tests de throttling usan la suya.
NO_CACHE = {"default": {"BACKEND": "django.core.cache.backends.dummy.DummyCache"}}


@override_settings(CACHES=NO_CACHE)
class BaseAPITestCase(APITestCase):
    """Clase base de los tests de la API."""
