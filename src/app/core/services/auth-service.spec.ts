import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { environment } from '../../../environments/environments';
import { AuthService } from './auth-service';

describe('AuthService', () => {
  let http: HttpTestingController;
  let auth: AuthService;

  const usuario = {
    id: 8,
    rol_id: 2,
    rol: 'usuarios',
    nombre: 'Ana',
    apellido: 'Prueba',
    edad: 30,
    email: 'ana@example.test',
    pantallas: [],
  };

  beforeEach(() => {
    localStorage.removeItem('xcassty-token');
    localStorage.removeItem('xcassty-usuario');
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    auth = TestBed.inject(AuthService);
  });

  afterEach(() => {
    http.verify();
    localStorage.removeItem('xcassty-token');
    localStorage.removeItem('xcassty-usuario');
  });

  it('uses the role permissions returned by the API to choose and protect screens', () => {
    auth.login(usuario.email, 'password').subscribe();
    http.expectOne(`${environment.apiUrl}/auth/login`).flush({
      access_token: `header.${btoa(JSON.stringify({ exp: Date.now() / 1000 + 3600 }))}.signature`,
      token_type: 'bearer',
      usuario,
    });

    expect(auth.puedeVer('productos')).toBe(false);
    expect(auth.puedeVer('roles')).toBe(false);
    expect(auth.esAdministrador()).toBe(false);
    expect(auth.puedeVerRuta('/inicio')).toBe(false);
    expect(auth.puedeVerRuta('/pedidos')).toBe(false);
    expect(auth.puedeVerRuta('/roles/1/editar')).toBe(false);
    expect(auth.puedeVerRuta('/productos/1/ver')).toBe(false);
    expect(auth.rutaInicial()).toBe('/sin-acceso');
  });

  it('refreshes permissions from the current role record', () => {
    auth.login(usuario.email, 'password').subscribe();
    http.expectOne(`${environment.apiUrl}/auth/login`).flush({
      access_token: `header.${btoa(JSON.stringify({ exp: Date.now() / 1000 + 3600 }))}.signature`,
      token_type: 'bearer',
      usuario,
    });

    auth.refrescarUsuario().subscribe();
    http.expectOne(`${environment.apiUrl}/auth/yo`).flush({
      ...usuario,
      rol: 'admin',
      pantallas: ['productos', 'usuarios', 'roles'],
    });

    expect(auth.puedeVer('roles')).toBe(true);
    expect(auth.esAdministrador()).toBe(true);
    expect(auth.puedeVerRuta('/inicio')).toBe(true);
    expect(auth.puedeVerRuta('/pedidos')).toBe(true);
    expect(auth.rutaInicial()).toBe('/inicio');
  });
});
