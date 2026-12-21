import { inject } from '@angular/core';
import { CanActivateFn, RedirectFunction, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { Pantalla } from '../models/pantallas';
import { AuthService } from '../services/auth-service';

export const pantallaGuard: CanActivateFn = (ruta) => {
  const pantalla = ruta.data['pantalla'] as Pantalla | undefined;
  if (pantalla === undefined) {
    return true;
  }

  const auth = inject(AuthService);
  const router = inject(Router);
  const soloAdmin = ruta.data['soloAdmin'] === true;
  return auth.refrescarUsuario().pipe(
    map((usuario) => {
      const tieneAcceso = soloAdmin
        ? usuario.rol === 'admin'
        : usuario.pantallas.includes(pantalla);
      return tieneAcceso ? true : router.createUrlTree(['/sin-acceso']);
    }),
    catchError(() => {
      const tieneAcceso = soloAdmin ? auth.esAdministrador() : auth.puedeVer(pantalla);
      return of(tieneAcceso ? true : router.createUrlTree(['/sin-acceso']));
    }),
  );
};

export const inicioSegunRol: RedirectFunction = () => {
  return inject(AuthService).rutaInicial();
};