from unittest import TestCase

from app.routers.tienda import listar_productos


class FakeResult:
    def mappings(self):
        return self

    def __iter__(self):
        return iter(
            [
                {
                    "id": 1,
                    "nombre": "Monitor",
                    "precio": 159,
                    "stock": 8,
                    "descripcion": "Full HD, 75 Hz",
                    "categoria": "Monitores",
                    "imagen_url": "/media/productos/monitor.jpg",
                }
            ]
        )


class FakeDb:
    def execute(self, query):
        self.query = str(query)
        return FakeResult()


class TestTiendaImages(TestCase):
    def test_product_listing_includes_uploaded_image_url(self):
        db = FakeDb()

        productos = listar_productos(db)

        self.assertIn("imagen_url", db.query)
        self.assertEqual(productos[0]["imagen_url"], "/media/productos/monitor.jpg")
