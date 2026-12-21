export interface Producto {
  id: number;
  nombre: string;
  precio: number;
  stock: number;
  descripcion: string | null;
  categoria: string;
  imagen_url: string | null;
}

export interface ProductoInput {
  nombre: string;
  precio: number;
  stock: number;
  descripcion?: string | null;
  categoria: string;
  imagen_url?: string | null;
}