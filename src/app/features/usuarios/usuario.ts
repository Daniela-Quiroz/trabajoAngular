export interface Usuario {
  id: number;
  rol_id: number;
  nombre: string;
  apellido: string;
  edad: number;
  email: string;
}

export interface UsuarioInput {
  rol_id: number;
  nombre: string;
  apellido: string;
  edad: number;
  email: string;
  password?: string;
}