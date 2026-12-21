from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.core.security import UsuarioActual, cifrar_password, crear_token, verificar_password
from app.routers.usuarios import obtener_usuario
from app.schemas.auth import LoginIn, RegistroIn

router = APIRouter(prefix="/api/auth", tags=["Autenticación"])

DbSession = Annotated[Session, Depends(get_db)]

def respuesta_sesion(usuario_id: int, rol: str, db: Session) -> dict:
    return {
        "access_token": crear_token(usuario_id, rol),
        "token_type": "bearer",
        "usuario": obtener_usuario(usuario_id, db),
    }


@router.post("/registro", status_code=201)
def registro(datos: RegistroIn, db: DbSession):
    rol = db.execute(
        text("SELECT id, nombre FROM roles WHERE id = :id"),
        {"id": settings.registration_role_id},
    ).mappings().first()

    if rol is None:
        raise HTTPException(
            status_code=500,
            detail=f"No existe el rol configurado para registros (ID {settings.registration_role_id}).",
        )

    try:
        nuevo_id = db.execute(
            text(
                "INSERT INTO usuarios (rol_id, nombre, apellido, edad, email, password_hash) "
                "VALUES (:rol_id, :nombre, :apellido, :edad, :email, :password_hash) "
                "RETURNING id"
            ),
            {
                "rol_id": rol["id"],
                "nombre": datos.nombre.strip(),
                "apellido": datos.apellido.strip(),
                "edad": datos.edad,
                "email": datos.email.strip().lower(),
                "password_hash": cifrar_password(datos.password),
            },
        ).scalar_one()
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="Ya existe una cuenta con ese email")

    return respuesta_sesion(nuevo_id, rol["nombre"], db)


@router.post("/login")
def login(datos: LoginIn, db: DbSession):
    usuario = db.execute(
        text(
            "SELECT u.id, u.password_hash, r.nombre AS rol "
            "FROM usuarios u "
            "JOIN roles r ON r.id = u.rol_id "
            "WHERE lower(u.email) = lower(:email)"
        ),
        {"email": datos.email.strip()},
    ).mappings().first()

    if usuario is None or not verificar_password(datos.password, usuario["password_hash"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Email o contraseña incorrectos",
        )

    return respuesta_sesion(usuario["id"], usuario["rol"], db)


@router.get("/yo")
def quien_soy(usuario: UsuarioActual, db: DbSession):
    return obtener_usuario(usuario["id"], db)