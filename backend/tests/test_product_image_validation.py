from unittest import TestCase

from fastapi import HTTPException

from app.routers.productos import MAX_IMAGE_BYTES, validar_imagen


class TestProductImageValidation(TestCase):
    def test_accepts_supported_image_signatures(self):
        self.assertEqual(validar_imagen("image/png", b"\x89PNG\r\n\x1a\nimage"), ".png")
        self.assertEqual(validar_imagen("image/jpeg", b"\xff\xd8\xffimage"), ".jpg")
        self.assertEqual(validar_imagen("image/webp", b"RIFF0000WEBPimage"), ".webp")

    def test_rejects_mismatched_mime_and_file_content(self):
        with self.assertRaises(HTTPException) as error:
            validar_imagen("image/png", b"not a png")
        self.assertEqual(error.exception.status_code, 415)

    def test_rejects_empty_and_oversized_images(self):
        with self.assertRaises(HTTPException) as empty_error:
            validar_imagen("image/png", b"")
        self.assertEqual(empty_error.exception.status_code, 400)

        with self.assertRaises(HTTPException) as size_error:
            validar_imagen("image/png", b"\x89PNG\r\n\x1a\n" + b"x" * MAX_IMAGE_BYTES)
        self.assertEqual(size_error.exception.status_code, 413)
