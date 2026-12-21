import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRouteSnapshot, NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { AuthService } from '../../core/services/auth-service';
import { MenuEstado } from '../../core/services/menu-estado';
import { TemaEstado } from '../../core/services/tema-estado';

@Component({
  imports: [],
  selector: 'app-navbar',
  styleUrl: './navbar.css',
  templateUrl: './navbar.html',
})
export class Navbar {
  private readonly router = inject(Router);
  readonly menu = inject(MenuEstado);
  readonly tema = inject(TemaEstado);
  readonly auth = inject(AuthService);

  readonly titulo = signal('Inicio');
  readonly menuOpen = signal(false);

  constructor() {
    this.actualizarTitulo();
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.actualizarTitulo());
  }

  nombreRol(): string {
    const rol = this.auth.usuario()?.rol?.trim();
    if (!rol) return 'Usuario';
    switch (rol.toLowerCase()) {
      case 'admin':
        return 'Administrador';
      case 'usuario':
      case 'usuarios':
        return 'Usuario';
      default:
        return rol;
    }
  }

  nombreCompleto(): string {
    const usuario = this.auth.usuario();
    return [usuario?.nombre, usuario?.apellido].filter(Boolean).join(' ') || 'Cuenta de usuario';
  }

  toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  cerrarSesion(): void {
    this.menuOpen.set(false);
    this.auth.cerrarSesion();
  }

  private actualizarTitulo(): void {
    let ruta: ActivatedRouteSnapshot = this.router.routerState.snapshot.root;
    while (ruta.firstChild) {
      ruta = ruta.firstChild;
    }
    this.titulo.set(ruta.data['titulo'] ?? 'Inicio');
  }
}
