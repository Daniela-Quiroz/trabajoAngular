from typing import Annotated

from fastapi import Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import text
from sqlalchemy.orm import Session
from app.routers import productos
from app.routers import usuarios
from app.routers import roles 
from app.routers import auth
from app.core.config import settings
from app.core.database import get_db
from app.routers import tienda
from app.routers import pedidos
from app.routers.productos import MEDIA_ROOT


app = FastAPI(title=" Tienda API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(productos.router)
app.include_router(roles.router)
app.include_router(usuarios.router)
app.include_router(auth.router)
app.include_router(tienda.router)
app.include_router(pedidos.router)

MEDIA_ROOT.mkdir(parents=True, exist_ok=True)
app.mount("/media", StaticFiles(directory=MEDIA_ROOT), name="media")

@app.get("/api/health", tags=["Sistema"])
def health(db: Annotated[Session, Depends(get_db)]) -> dict[str, str]:
    db.execute(text("SELECT 1"))
    return {"status": "ok", "database": "ok"}