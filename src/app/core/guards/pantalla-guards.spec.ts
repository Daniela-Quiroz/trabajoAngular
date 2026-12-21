import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  GuardResult,
  Router,
  UrlTree,
  provideRouter,
} from '@angular/router';
import { firstValueFrom, isObservable, of } from 'rxjs';
import { describe, expect, it } from 'vitest';
import { AuthService } from '../services/auth-service';
import { pantallaGuard } from './pantalla-guards';

describe('pantallaGuard', () => {
  let esAdmin: boolean;
  let pantallas: string[];

  beforeEach(() => {
    esAdmin = false;
    pantallas = ['productos'];
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: {
            puedeVer: (pantalla: string) => pantallas.includes(pantalla),
            esAdministrador: () => esAdmin,
            rutaInicial: () => '/inicio',
            pantallas: () => ['', 'productos'],
            refrescarUsuario: () =>
              of({ rol: esAdmin ? 'admin' : 'usuarios', pantallas }),
          },
        },
      ],
    });
  });

  async function comprobarPantalla(
    pantalla: string,
    soloAdmin = false,
  ): Promise<GuardResult> {
    const router = TestBed.inject(Router);
    const route = new ActivatedRouteSnapshot();
    route.data = { pantalla, soloAdmin };
    const result = TestBed.runInInjectionContext(() =>
      pantallaGuard(route, router.routerState.snapshot),
    );
    return isObservable(result) ? firstValueFrom(result) : result;
  }

  it('allows a route granted to the signed-in role', async () => {
    const result = await comprobarPantalla('productos');
    expect(result).toBe(true);
  });

  it('redirects a route not granted to the signed-in role', async () => {
    const result = await comprobarPantalla('roles');
    expect(result).toBeInstanceOf(UrlTree);
    expect(TestBed.inject(Router).serializeUrl(result as UrlTree)).toBe('/sin-acceso');
  });

  it('treats the empty key for Inicio as a protected screen', async () => {
    const result = await comprobarPantalla('');
    expect(result).toBeInstanceOf(UrlTree);
    expect(TestBed.inject(Router).serializeUrl(result as UrlTree)).toBe('/sin-acceso');
  });

  it('only allows administrators to open product edit routes', async () => {
    const userResult = await comprobarPantalla('productos', true);
    expect(userResult).toBeInstanceOf(UrlTree);
    expect(TestBed.inject(Router).serializeUrl(userResult as UrlTree)).toBe('/sin-acceso');

    esAdmin = true;
    expect(await comprobarPantalla('productos', true)).toBe(true);
  });

  it('allows only administrators to access Inicio even without the empty screen permission', async () => {
    pantallas = [];
    const userResult = await comprobarPantalla('', true);
    expect(userResult).toBeInstanceOf(UrlTree);

    esAdmin = true;
    expect(await comprobarPantalla('', true)).toBe(true);
  });
});
