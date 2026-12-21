import { Routes } from '@angular/router';
import { MainLayout } from './layouts/main-layout/main-layout';
import { Inicio } from './pages/inicio/inicio';
import { Productos } from './features/productos/productos';
import { Usuarios } from './features/usuarios/usuarios';
import { ProductoForm } from './features/productos/producto-form/producto-form';
import { ProductoDetalle } from './features/productos/producto-detalle/producto-detalle';
import { UsuarioForm } from './features/usuarios/usuario-form/usuario-form';
import { Roles } from './features/roles/roles';
import { RolForm } from './features/roles/rol-form/rol-form';
import { Login } from './features/auth/login/login';
import { Registro } from './features/auth/registro/registro';
import { SinAcceso } from './features/sin-acceso/sin-acceso';
import { invitadoGuard } from './core/guards/invitado-guard';
import { authGuard } from './core/guards/auth-guard';
import { inicioSegunRol, pantallaGuard } from './core/guards/pantalla-guards';
import { Tienda } from './features/tienda/tienda';
import { Carrito } from './features/carrito/carrito';
import { Pedidos } from './features/pedidos/pedidos';
import { Comprobante } from './features/pedidos/comprobante';



export const routes: Routes = [
  { path: 'login', component: Login, data: { titulo: 'Login' }, canActivate: [invitadoGuard]},
  { path: 'registro', component: Registro, data: { titulo: 'Registro' }, canActivate: [invitadoGuard] },
  {
    path: '',
    component: MainLayout,
    canActivate:[authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: inicioSegunRol },
      {
        path: 'inicio',
        component: Inicio,
        canActivate: [pantallaGuard],
        data: { pantalla: '', soloAdmin: true },
      },
      { path: 'sin-acceso', component: SinAcceso, data: { titulo: 'Acceso restringido' } },
      { path: 'productos', component: Productos, canActivate: [pantallaGuard], data: { pantalla: 'productos' }},
      { path: 'productos/nuevo', component: ProductoForm, canActivate: [pantallaGuard], data: { titulo: 'Nuevo Producto', pantalla: 'productos', soloAdmin: true } },
      { path: 'productos/:id/editar', component: ProductoForm, canActivate: [pantallaGuard], data: { titulo: 'Editar', pantalla: 'productos', soloAdmin: true } },
      { path: 'productos/:id/ver', component: ProductoDetalle, canActivate: [pantallaGuard], data: { titulo: 'Ver producto', pantalla: 'productos' } },
      { path: 'usuarios', component: Usuarios, canActivate: [pantallaGuard], data: { pantalla: 'usuarios' }},
      { path: 'usuarios/nuevo', component: UsuarioForm, canActivate: [pantallaGuard], data: { titulo: 'Nuevo Usuario', pantalla: 'usuarios' } },
      { path: 'usuarios/:id/editar', component: UsuarioForm, canActivate: [pantallaGuard], data: { titulo: 'Editar', pantalla: 'usuarios' } },
      { path: 'roles', component: Roles, canActivate: [pantallaGuard], data:{titulo:'Roles', pantalla: 'roles'}},
      { path: 'roles/nuevo', component: RolForm, canActivate: [pantallaGuard], data: { titulo: 'Nuevo rol', pantalla: 'roles' } },
      { path: 'roles/:id/editar', component: RolForm, canActivate: [pantallaGuard], data: { titulo: 'Editar rol', pantalla: 'roles' } },
      { path: 'tienda', component: Tienda, canActivate: [pantallaGuard], data: { titulo: 'Tienda', pantalla: 'tienda' } },
      { path: 'carrito', component: Carrito, canActivate: [pantallaGuard], data: { titulo: 'Carrito', pantalla: 'tienda' } },
      { path: 'mis_pedidos/:id/comprobante', component: Comprobante, canActivate: [pantallaGuard], data: { titulo: 'Comprobante de compra', pantalla: 'tienda' } },
      { path: 'mis_pedidos', component: Pedidos, canActivate: [pantallaGuard], data: { titulo: 'Mis Pedidos ', pantalla: 'tienda' } },
      { path: 'pedidos', component: Pedidos, canActivate: [pantallaGuard], data: { titulo: 'Todos los pedidos', pantalla: 'tienda', soloAdmin: true, todos: true } },
    ],
  },
];