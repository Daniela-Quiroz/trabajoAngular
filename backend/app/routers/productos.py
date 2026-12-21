from typing import Annotated
from pathlib import Path
from uuid import uuid4

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import exigir_administrador, requiere_pantalla
from app.schemas.producto import ProductoIn

router = APIRouter(
    prefix="/api/productos",
    tags=["Productos"],
    dependencies=[Depends(requiere_pantalla("productos"))],
)

MEDIA_ROOT = Path(__file__).resolve().parents[2] / "uploads"
PRODUCT_IMAGE_DIR = MEDIA_ROOT / "productos"
MAX_IMAGE_BYTES = 5 * 1024 * 1024
IMAGE_SIGNATURES = {
    "image/jpeg": (".jpg", lambda data: data.startswith(b"\xff\xd8\xff")),
    "image/png": (".png", lambda data: data.startswith(b"\x89PNG\r\n\x1a\n")),
    "image/webp": (".webp", lambda data: data.startswith(b"RIFF") and data[8:12] == b"WEBP"),
}

COLUMNAS = "id, nombre, precio, stock, descripcion, categoria, imagen_url"

DbSession = Annotated[Session, Depends(get_db)]


def validar_imagen(content_type: str | None, contenido: bytes) -> str:
    if len(contenido) > MAX_IMAGE_BYTES:
        raise HTTPException(status_code=413, detail="La imagen no puede superar los 5 MB.")
    if not contenido:
        raise HTTPException(status_code=400, detail="El archivo de imagen está vacío.")

    firma = IMAGE_SIGNATURES.get(content_type or "")
    if firma is None or not firma[1](contenido):
        raise HTTPException(status_code=415, detail="Usa una imagen JPG, PNG o WebP válida.")
    return firma[0]


@router.get("")
def listar_productos(db: DbSession):
    resultado = db.execute(text(f"SELECT {COLUMNAS} FROM productos ORDER BY id"))
    return [dict(row) for row in resultado.mappings()]


@router.get("/{producto_id}")
def obtener_producto(producto_id: int, db: DbSession):
    resultado = db.execute(
        text(f"SELECT {COLUMNAS} FROM productos WHERE id = :id"),
        {"id": producto_id},
    ).mappings().first()

    if resultado is None:
        raise HTTPException(status_code=404, detail="Producto no encontrado")

    return dict(resultado)


@router.post("/imagenes", dependencies=[Depends(exigir_administrador())])
async def subir_imagen_producto(imagen: UploadFile = File(...)):
    contenido = await imagen.read(MAX_IMAGE_BYTES + 1)
    extension = validar_imagen(imagen.content_type, contenido)
    nombre = f"{uuid4().hex}{extension}"

    PRODUCT_IMAGE_DIR.mkdir(parents=True, exist_ok=True)
    (PRODUCT_IMAGE_DIR / nombre).write_bytes(contenido)

    return {"imagen_url": f"/media/productos/{nombre}"}


@router.post("", status_code=201, dependencies=[Depends(exigir_administrador())])
def crear_producto(producto: ProductoIn, db: DbSession):
    resultado = db.execute(
        text(
            "INSERT INTO productos (nombre, precio, stock, descripcion, categoria, imagen_url) "
            "VALUES (:nombre, :precio, :stock, :descripcion, :categoria, :imagen_url) "
            f"RETURNING {COLUMNAS}"
        ),
        producto.model_dump(),
    ).mappings().one()
    db.commit()

    return dict(resultado)


@router.put("/{producto_id}", dependencies=[Depends(exigir_administrador())])
def actualizar_producto(producto_id: int, producto: ProductoIn, db: DbSession):
    resultado = db.execute(
        text(
            "UPDATE productos "
            "SET nombre = :nombre, precio = :precio, stock = :stock, "
            "descripcion = :descripcion, categoria = :categoria, imagen_url = :imagen_url "
            "WHERE id = :id "
            f"RETURNING {COLUMNAS}"
        ),
        {**producto.model_dump(), "id": producto_id},
    ).mappings().first()

    if resultado is None:
        raise HTTPException(status_code=404, detail="Producto no encontrado")

    db.commit()
    return dict(resultado)


@router.delete("/{producto_id}", status_code=204, dependencies=[Depends(exigir_administrador())])
def eliminar_producto(producto_id: int, db: DbSession) -> None:
    resultado = db.execute(
        text("DELETE FROM productos WHERE id = :id RETURNING id"),
        {"id": producto_id},
    ).first()

    if resultado is None:
        raise HTTPException(status_code=404, detail="Producto no encontrado")

    db.commit()