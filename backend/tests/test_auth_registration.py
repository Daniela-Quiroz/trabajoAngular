from unittest import TestCase
from unittest.mock import patch

from app.routers import auth
from app.schemas.auth import RegistroIn


class FakeResult:
    def mappings(self):
        return self

    def first(self):
        return {"id": 2, "nombre": "usuarios"}

    def scalar_one(self):
        return 42


class FakeDb:
    def __init__(self):
        self.calls = []
        self.committed = False

    def execute(self, query, params):
        self.calls.append((str(query), params))
        return FakeResult()

    def commit(self):
        self.committed = True


class TestRegistro(TestCase):
    def test_uses_configured_role_id_when_role_name_is_renamed(self):
        db = FakeDb()
        datos = RegistroIn(
            nombre="Test",
            apellido="Registro",
            edad=25,
            email="test@example.test",
            password="Password123!",
        )

        with (
            patch.object(auth, "cifrar_password", return_value="hash"),
            patch.object(
                auth,
                "respuesta_sesion",
                side_effect=lambda usuario_id, rol, session: {
                    "id": usuario_id,
                    "rol": rol,
                },
            ),
        ):
            respuesta = auth.registro(datos, db)

        self.assertIn("WHERE id = :id", db.calls[0][0])
        self.assertEqual(db.calls[0][1], {"id": auth.settings.registration_role_id})
        self.assertEqual(db.calls[1][1]["rol_id"], 2)
        self.assertEqual(respuesta, {"id": 42, "rol": "usuarios"})
        self.assertTrue(db.committed)
