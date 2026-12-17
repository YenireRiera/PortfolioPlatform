from django.core.cache import cache
from django.test import override_settings
from rest_framework import status
from rest_framework.test import APITestCase

from api.testing import BaseAPITestCase
from apps.contact.models import ContactMessage
from apps.services.models import Category, Service

URL = "/api/contact/"

VALID_DATA = {
    "name": "María Pérez",
    "email": "maria@example.com",
    "phone": "",
    "company": "",
    "service": None,
    "subject": "Consulta de servicios",
    "message": "Quisiera recibir información.",
}


class ContactMessageAPITests(BaseAPITestCase):
    def post(self, **changes):
        return self.client.post(URL, {**VALID_DATA, **changes}, format="json")

    def test_create_contact_message(self):
        response = self.post()
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(ContactMessage.objects.count(), 1)
        self.assertEqual(ContactMessage.objects.get().status, "new")

    def test_optional_fields_can_be_omitted(self):
        data = {key: VALID_DATA[key] for key in ("name", "email", "subject", "message")}
        response = self.client.post(URL, data, format="json")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

    def test_text_fields_are_stripped(self):
        self.post(name="  Ana  ", subject="  Hola ", message="  Texto  ")
        saved = ContactMessage.objects.get()
        self.assertEqual((saved.name, saved.subject, saved.message), ("Ana", "Hola", "Texto"))

    def test_reject_blank_required_fields(self):
        for field in ("name", "subject", "message"):
            with self.subTest(field=field):
                response = self.post(**{field: "   "})
                self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
                self.assertIn(field, response.data)
        self.assertEqual(ContactMessage.objects.count(), 0)

    def test_reject_missing_required_fields(self):
        response = self.client.post(URL, {}, format="json")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(set(response.data), {"name", "email", "subject", "message"})

    def test_reject_invalid_email(self):
        response = self.post(email="no-es-un-correo")
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("email", response.data)

    def test_message_can_reference_an_existing_service(self):
        category = Category.objects.create(name="Web", slug="web")
        service = Service.objects.create(
            category=category, name="Apps", slug="apps", short_description="r", description="d"
        )
        response = self.post(service=service.pk)
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(ContactMessage.objects.get().service, service)

    def test_reject_unknown_service(self):
        response = self.post(service=9999)
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("service", response.data)

    def test_status_cannot_be_set_by_the_sender(self):
        response = self.post(status="closed")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(ContactMessage.objects.get().status, "new")

    def test_messages_cannot_be_read_through_the_api(self):
        self.post()
        for method in (self.client.get, self.client.put, self.client.delete):
            with self.subTest(method=method.__name__):
                response = method(URL)
                self.assertEqual(response.status_code, status.HTTP_405_METHOD_NOT_ALLOWED)


@override_settings(
    CACHES={"default": {"BACKEND": "django.core.cache.backends.locmem.LocMemCache", "LOCATION": "contact-throttle"}}
)
class ContactThrottleTests(APITestCase):
    def setUp(self):
        cache.clear()

    def test_sixth_message_within_an_hour_is_rejected(self):
        for _ in range(5):
            self.assertEqual(self.client.post(URL, VALID_DATA, format="json").status_code, status.HTTP_201_CREATED)
        response = self.client.post(URL, VALID_DATA, format="json")
        self.assertEqual(response.status_code, status.HTTP_429_TOO_MANY_REQUESTS)
        self.assertEqual(ContactMessage.objects.count(), 5)
