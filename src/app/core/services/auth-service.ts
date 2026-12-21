import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environments';
import { PANTALLAS, Pantalla } from '../models/pantallas';
import { DatosRegistro, RespuestaSesion, UsuarioSesion } from '../models/sesion';

const CLAVE_TOKEN = 'xcassty-token';
const CLAVE_USUARIO = 'xcassty-usuario';

function leer(clave: string): string | null {
  try {
    return localStorage.getItem(clave);
  } catch {
    return null;
  }
}

function tokenVencido(token: string): boolean {
  try {
    const parte = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const datos = JSON.parse(atob(parte));
    return typeof datos.exp !== 'number' || datos.exp * 1000 <= Date.now();
  } catch {
    return true;
  }
}

function usuarioGuardado(): UsuarioSesion | null {
  const texto = leer(CLAVE_USUARIO);
  if (!texto) return null;
  try {
    return JSON.parse(texto) as UsuarioSesion;
  } catch {
    return null;
  }
}

function tokenInicial(): string | null {
  const token = leer(CLAVE_TOKEN);
  return token && !tokenVencido(token) ? token : null;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly url = `${environment.apiUrl}/auth`;

  private readonly tokenActual = signal<string | null>(tokenInicial());
  private readonly usuarioActual = signal<UsuarioSesion | null>(
    this.tokenActual() ? usuarioGuardado() : null,
  );

  readonly usuario = this.usuarioActual.asReadonly();
  readonly autenticado = computed(() => this.tokenActual() !== null && this.usuarioActual() !== null);
  readonly pantallas = computed<Pantalla[]>(() => this.usuarioActual()?.pantallas ?? []);

  token(): string | null {
    return this.tokenActual();
  }

  puedeVer(pantalla: Pantalla): boolean {
    return this.pantallas().includes(pantalla);
  }

  esAdministrador(): boolean {
    return this.usuarioActual()?.rol === 'admin';
  }

  puedeVerRuta(url: string): boolean {
    const ruta = url.split(/[?#]/, 1)[0];
    const segmento = ruta.split('/').filter(Boolean)[0];
    if (!segmento) {
      return true;
    }

    if (segmento === 'inicio') {
      return this.esAdministrador();
    }

    if (segmento === 'pedidos') {
      return this.esAdministrador();
    }

    const pantalla =
      segmento === 'carrito' || segmento === 'mis-pedidos' || segmento === 'mis_pedidos'
        ? 'tienda'
        : segmento;
    const opcion = PANTALLAS.find((item) => item.clave === pantalla);
    return opcion ? this.puedeVer(opcion.clave) : false;
  }

  rutaInicial(): string {
    if (this.esAdministrador()) {
      return '/inicio';
    }

    const primera = this.pantallas()[0];
    if (primera === undefined || primera === '') {
      return '/sin-acceso';
    }
    return `/${primera}`;
  }

  login(email: string, password: string): Observable<RespuestaSesion> {
    return this.http
      .post<RespuestaSesion>(`${this.url}/login`, { email, password })
      .pipe(tap((respuesta) => this.guardarSesion(respuesta)));
  }

  registro(datos: DatosRegistro): Observable<RespuestaSesion> {
    return this.http
      .post<RespuestaSesion>(`${this.url}/registro`, datos)
      .pipe(tap((respuesta) => this.guardarSesion(respuesta)));
  }

  refrescarUsuario(): Observable<UsuarioSesion> {
    return this.http
      .get<UsuarioSesion>(`${this.url}/yo`)
      .pipe(tap((usuario) => this.guardarUsuario(usuario)));
  }

  cerrarSesion(): void {
    this.descartarSesion();
    this.router.navigateByUrl('/login');
  }

  descartarSesion(): void {
    localStorage.removeItem(CLAVE_TOKEN);
    localStorage.removeItem(CLAVE_USUARIO);
    this.tokenActual.set(null);
    this.usuarioActual.set(null);
  }

  private guardarSesion(respuesta: RespuestaSesion): void {
    localStorage.setItem(CLAVE_TOKEN, respuesta.access_token);
    this.tokenActual.set(respuesta.access_token);
    this.guardarUsuario(respuesta.usuario);
  }

  private guardarUsuario(usuario: UsuarioSesion): void {
    localStorage.setItem(CLAVE_USUARIO, JSON.stringify(usuario));
    this.usuarioActual.set(usuario);
  }
}