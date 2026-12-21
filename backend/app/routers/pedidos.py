from decimal import Decimal
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import requiere_pantalla
from app.schemas.pedido import PedidoIn

router = APIRouter(prefix="/api/pedidos", tags=["Pedidos"])

DbSession = Annotated[Session, Depends(get_db)]
Cliente = Annotated[dict, Depends(requiere_pantalla("tienda"))]


def obtener_pedido(pedido_id: int, db: Session) -> dict | None:
    cabecera = db.execute(
        text(
            "SELECT id, usuario_id, total, estado, creado_en "
            "FROM pedidos WHERE id = :id"
        ),
        {"id": pedido_id},
    ).mappings().first()

    if cabecera is None:
        return None

    items = db.execute(
        text(
            "SELECT producto_id, nombre_producto, precio_unitario, cantidad, subtotal "
            "FROM detalle_pedido WHERE pedido_id = :id ORDER BY id"
        ),
        {"id": pedido_id},
    ).mappings().all()

    return {**cabecera, "items": [dict(item) for item in items]}


@router.post("", status_code=201)
def crear_pedido(pedido: PedidoIn, usuario: Cliente, db: DbSession):
    # 1. Juntar productos repetidos: {producto_id: cantidad_total}
    cantidades: dict[int, int] = {}
    for item in pedido.items:
        cantidades[item.producto_id] = cantidades.get(item.producto_id, 0) + item.cantidad
    ids = sorted(cantidades)

    try:
        # 2. Leer y BLOQUEAR los productos hasta terminar la compra
        filas = db.execute(
            text(
                "SELECT id, nombre, precio, stock FROM productos "
                "WHERE id = ANY(:ids) ORDER BY id FOR UPDATE"
            ),
            {"ids": ids},
        ).mappings().all()
        productos = {fila["id"]: fila for fila in filas}

        # 3a. ¿Existen todos?
        faltantes = [pid for pid in ids if pid not in productos]
        if faltantes:
            raise HTTPException(status_code=404, detail=f"Productos no encontrados: {faltantes}")

        # 3b. ¿Hay stock suficiente?
        sin_stock = []
        for pid in ids:
            producto = productos[pid]
            if producto["stock"] < cantidades[pid]:
                sin_stock.append(f'"{producto["nombre"]}" (quedan {producto["stock"]})')
        if sin_stock:
            raise HTTPException(
                status_code=409,
                detail="Stock insuficiente: " + ", ".join(sin_stock),
            )

        # 4. Calcular con los precios de la BD
        lineas = []
        total = Decimal("0")
        for pid in ids:
            producto = productos[pid]
            cantidad = cantidades[pid]
            subtotal = producto["precio"] * cantidad
            total += subtotal
            lineas.append({
                "producto_id": pid,
                "nombre": producto["nombre"],
                "precio": producto["precio"],
                "cantidad": cantidad,
                "subtotal": subtotal,
            })

        # 5. Guardar el pedido y sus líneas
        pedido_id = db.execute(
            text("INSERT INTO pedidos (usuario_id, total) VALUES (:usuario_id, :total) RETURNING id"),
            {"usuario_id": usuario["id"], "total": total},
        ).scalar_one()

        db.execute(
            text(
                "INSERT INTO detalle_pedido "
                "(pedido_id, producto_id, nombre_producto, precio_unitario, cantidad, subtotal) "
                "VALUES (:pedido_id, :producto_id, :nombre, :precio, :cantidad, :subtotal)"
            ),
            [{**linea, "pedido_id": pedido_id} for linea in lineas],
        )

        # 6. Descontar el stock
        db.execute(
            text("UPDATE productos SET stock = stock - :cantidad WHERE id = :producto_id"),
            [{"producto_id": l["producto_id"], "cantidad": l["cantidad"]} for l in lineas],
        )

        # 7. Confirmar todo junto
        db.commit()

    except HTTPException:
        db.rollback()
        raise
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="No se pudo completar la compra por falta de stock.")

    return obtener_pedido(pedido_id, db)

@router.get("/mios")
def mis_pedidos(usuario: Cliente, db: DbSession):
    cabeceras = db.execute(
        text(
            "SELECT id, usuario_id, total, estado, creado_en "
            "FROM pedidos WHERE usuario_id = :usuario_id "
            "ORDER BY creado_en DESC, id DESC"
        ),
        {"usuario_id": usuario["id"]},
    ).mappings().all()

    if not cabeceras:
        return []

    ids = [c["id"] for c in cabeceras]
    detalles = db.execute(
        text(
            "SELECT pedido_id, producto_id, nombre_producto, precio_unitario, cantidad, subtotal "
            "FROM detalle_pedido WHERE pedido_id = ANY(:ids) ORDER BY id"
        ),
        {"ids": ids},
    ).mappings().all()

    items_por_pedido: dict[int, list[dict]] = {pid: [] for pid in ids}
    for detalle in detalles:
        item = dict(detalle)
        pedido_id = item.pop("pedido_id")
        items_por_pedido[pedido_id].append(item)

    return [{**c, "items": items_por_pedido[c["id"]]} for c in cabeceras]


@router.get("/mios/{pedido_id}")
def mi_pedido(pedido_id: int, usuario: Cliente, db: DbSession):
    pedido = obtener_pedido(pedido_id, db)

    if pedido is None or pedido["usuario_id"] != usuario["id"]:
        raise HTTPException(status_code=404, detail="Pedido no encontrado")

    return pedido