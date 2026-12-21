from unittest import TestCase

from app.routers.pedidos import todos_pedidos


class FakeResult:
    def __init__(self, rows):
        self.rows = rows

    def mappings(self):
        return self

    def all(self):
        return self.rows


class FakeDb:
    def __init__(self):
        self.queries = []

    def execute(self, query, params=None):
        sql = str(query)
        self.queries.append(sql)
        if "FROM pedidos p JOIN usuarios u" in sql:
            return FakeResult(
                [
                    {
                        "id": 35,
                        "usuario_id": 8,
                        "nombre_cliente": "Lucía",
                        "apellido_cliente": "Torres",
                        "email_cliente": "lucia@example.test",
                        "total": 39.95,
                        "estado": "pagado",
                        "creado_en": "2026-12-21T16:00:00",
                    }
                ]
            )
        return FakeResult(
            [
                {
                    "pedido_id": 35,
                    "producto_id": 8,
                    "nombre_producto": "Teclado",
                    "precio_unitario": 39.95,
                    "cantidad": 1,
                    "subtotal": 39.95,
                }
            ]
        )


class TestAdminOrders(TestCase):
    def test_lists_orders_with_customer_data_and_items(self):
        db = FakeDb()

        pedidos = todos_pedidos({"id": 1}, db)

        self.assertIn("JOIN usuarios", db.queries[0])
        self.assertEqual(pedidos[0]["email_cliente"], "lucia@example.test")
        self.assertEqual(pedidos[0]["items"][0]["nombre_producto"], "Teclado")
