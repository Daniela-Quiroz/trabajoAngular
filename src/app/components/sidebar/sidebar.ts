import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MenuItem } from '../../core/models/menu-item';
import { AuthService } from '../../core/services/auth-service';
import { MenuEstado } from '../../core/services/menu-estado';

const OPCIONES_MENU: readonly MenuItem[] = [
  { etiqueta: 'Inicio', ruta: '/inicio', pantalla: '', icono: 'inicio' },
  { etiqueta: 'Tienda', ruta: '/tienda', pantalla: 'tienda', icono: 'tienda' },
  { etiqueta: 'Mis pedidos', ruta: '/mis_pedidos', pantalla: 'tienda', icono: 'pedidos' },
  { etiqueta: 'Todos los pedidos', ruta: '/pedidos', pantalla: 'tienda', icono: 'pedidos' },
  { etiqueta: 'Productos', ruta: '/productos', pantalla: 'productos', icono: 'productos' },
  { etiqueta: 'Usuarios', ruta: '/usuarios', pantalla: 'usuarios', icono: 'usuarios' },
  { etiqueta: 'Roles', ruta: '/roles', pantalla: 'roles', icono: 'roles' },
];

@Component({
  imports: [RouterLink, RouterLinkActive],
  selector: 'app-sidebar',
  styleUrl: './sidebar.css',
  templateUrl: './sidebar.html',
})
export class Sidebar {
  readonly menu = inject(MenuEstado);
  private readonly auth = inject(AuthService);

  readonly opciones = computed(() =>
    OPCIONES_MENU.filter((opcion) =>
      opcion.ruta === '/inicio' || opcion.ruta === '/pedidos'
        ? this.auth.esAdministrador()
        : opcion.ruta === '/mis_pedidos'
          ? !this.auth.esAdministrador() && this.auth.puedeVer(opcion.pantalla)
          : this.auth.puedeVer(opcion.pantalla),
    ),
  );
}
