import { Pantalla } from './pantallas';

export type MenuIcono =
  | 'inicio'
  | 'tienda'
  | 'pedidos'
  | 'productos'
  | 'usuarios'
  | 'roles';

export interface MenuItem {
  etiqueta: string;
  ruta: string;
  pantalla: Pantalla;
  icono: MenuIcono;
}
