from unittest import TestCase

from fastapi import HTTPException

from app.core.security import exigir_administrador, exigir_pantalla
from app.routers.usuarios import obtener_usuario


class FakeResult:
    def __init__(self, permissions):
        self.permissions = permissions

    def mappings(self):
        return self

    def first(self):
        return self.permissions

    def scalar_one_or_none(self):
        return self.permissions


class FakeDb:
    def __init__(self, permissions):
        self.permissions = permissions

    def execute(self, query, params):
        self.query = str(query)
        self.params = params
        return FakeResult(type("RolePermissions", (), {"pantallas": self.permissions})())


class FakeRoleDb:
    def __init__(self, role):
        self.role = role

    def execute(self, query, params):
        self.query = str(query)
        self.params = params
        return FakeResult(self.role)


class TestScreenPermissions(TestCase):
    def test_allows_a_screen_granted_by_the_role_table(self):
        db = FakeDb(["productos"])

        exigir_pantalla("productos")({"id": 8}, db)

        self.assertIn("JOIN roles", db.query)
        self.assertEqual(db.params, {"id": 8})

    def test_rejects_a_screen_not_granted_by_the_role_table(self):
        db = FakeDb(["productos"])

        with self.assertRaises(HTTPException) as error:
            exigir_pantalla("roles")({"id": 8}, db)

        self.assertEqual(error.exception.status_code, 403)

    def test_user_without_screen_permissions_cannot_access_product_api(self):
        with self.assertRaises(HTTPException) as error:
            exigir_pantalla("productos")({"id": 8}, FakeDb([]))

        self.assertEqual(error.exception.status_code, 403)

    def test_only_admin_can_modify_products(self):
        db = FakeRoleDb("admin")
        exigir_administrador()({"id": 8}, db)
        self.assertIn("roles", db.query)

    def test_user_cannot_modify_products(self):
        with self.assertRaises(HTTPException) as error:
            exigir_administrador()({"id": 8}, FakeRoleDb("usuarios"))

        self.assertEqual(error.exception.status_code, 403)

    def test_authenticated_user_data_includes_role_permissions(self):
        usuario = {
            "id": 8,
            "rol_id": 2,
            "rol": "usuarios",
            "nombre": "Ana",
            "apellido": "Prueba",
            "edad": 30,
            "email": "ana@example.test",
            "pantallas": ["productos"],
        }

        class FakeUserDb:
            def execute(self, query, params):
                self.query = str(query)
                self.params = params
                return FakeResult(usuario)

        db = FakeUserDb()
        respuesta = obtener_usuario(8, db)

        self.assertIn("r.pantallas", db.query)
        self.assertEqual(db.params, {"id": 8})
        self.assertEqual(respuesta["pantallas"], ["productos"])
        self.assertEqual(respuesta["rol"], "usuarios")
