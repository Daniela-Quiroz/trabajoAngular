from unittest import TestCase

from app.routers.usuarios import obtener_usuario


class FakeResult:
    def __init__(self, value):
        self.value = value

    def mappings(self):
        return self

    def first(self):
        return self.value


class FakeDb:
    def __init__(self, user):
        self.user = user

    def execute(self, query, params):
        self.query = str(query)
        self.params = params
        return FakeResult(self.user)


class TestAuthProfile(TestCase):
    def test_authenticated_user_data_includes_role_permissions(self):
        user = {
            "id": 8,
            "rol_id": 1,
            "nombre": "Lucia",
            "apellido": "Torres",
            "edad": 30,
            "email": "lucia@example.test",
            "rol": "admin",
            "pantallas": ["", "productos", "usuarios", "roles"],
        }
        db = FakeDb(user)

        response = obtener_usuario(8, db)

        self.assertIn("r.pantallas", db.query)
        self.assertIn("JOIN roles", db.query)
        self.assertEqual(db.params, {"id": 8})
        self.assertEqual(response["rol"], "admin")
        self.assertEqual(response["pantallas"], ["", "productos", "usuarios", "roles"])
