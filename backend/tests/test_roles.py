from unittest import TestCase

from app.routers.roles import actualizar_rol, crear_rol
from app.schemas.rol import RolIn


class FakeResult:
    def __init__(self, value):
        self.value = value

    def mappings(self):
        return self

    def first(self):
        return self.value

    def one(self):
        return self.value


class FakeDb:
    def __init__(self):
        self.calls = []
        self.committed = False

    def execute(self, query, params):
        self.calls.append((str(query), params))
        return FakeResult({"id": 7, "nombre": "admin", "pantallas": ["productos"]})

    def commit(self):
        self.committed = True


class TestRoles(TestCase):
    def setUp(self):
        self.rol = RolIn(
            nombre="admin",
            descripcion="Acceso al sistema",
            pantallas=["productos"],
        )

    def test_update_saves_role_and_screen_permissions(self):
        db = FakeDb()

        response = actualizar_rol(7, self.rol, db)

        query, params = db.calls[0]
        self.assertIn("descripcion = :descripcion, pantallas = :pantallas", query)
        self.assertIn("WHERE id = :id", query)
        self.assertEqual(params["pantallas"], ["productos"])
        self.assertEqual(params["id"], 7)
        self.assertEqual(response["id"], 7)
        self.assertTrue(db.committed)

    def test_create_inserts_role_permissions(self):
        db = FakeDb()

        response = crear_rol(self.rol, db)

        query, params = db.calls[0]
        self.assertIn("(nombre, descripcion, pantallas)", query)
        self.assertIn("VALUES (:nombre, :descripcion, :pantallas)", query)
        self.assertEqual(params["pantallas"], ["productos"])
        self.assertEqual(response["id"], 7)
        self.assertTrue(db.committed)
