from rest_framework import status

from api.testing import BaseAPITestCase


class SiteRoutesTests(BaseAPITestCase):
    def test_root_redirects_to_api_docs(self):
        response = self.client.get("/")
        self.assertRedirects(response, "/api/docs/", fetch_redirect_response=False)

    def test_api_docs_page_loads(self):
        self.assertEqual(self.client.get("/api/docs/").status_code, status.HTTP_200_OK)

    def test_openapi_schema_is_generated(self):
        response = self.client.get("/api/schema/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn(b"/api/projects/", response.content)
        self.assertIn(b"/api/contact/", response.content)

    def test_admin_login_page_loads(self):
        self.assertEqual(self.client.get("/admin/login/").status_code, status.HTTP_200_OK)
