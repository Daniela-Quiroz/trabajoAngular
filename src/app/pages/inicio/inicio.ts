import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { of } from 'rxjs';
import { AuthService } from '../../core/services/auth-service';
import { ProductosApi } from '../../features/productos/productos-api';
import { UsuariosApi } from '../../features/usuarios/usuarios-api';

type PuntoGrafica = {
  id: number;
  x: number;
  y: number;
  stock: number;
  nombre: string;
  etiqueta: string;
};

@Component({
  imports: [CurrencyPipe, DecimalPipe, RouterLink],
  selector: 'app-inicio',
  styleUrl: './inicio.css',
  templateUrl: './inicio.html',
})
export class Inicio {
  protected readonly auth = inject(AuthService);
  private readonly productosApi = inject(ProductosApi);
  private readonly usuariosApi = inject(UsuariosApi);

  protected readonly productos = rxResource({
    stream: () =>
      this.auth.puedeVer('productos') ? this.productosApi.listar() : of([]),
    defaultValue: [],
  });

  protected readonly usuarios = rxResource({
    stream: () => (this.auth.puedeVer('usuarios') ? this.usuariosApi.listar() : of([])),
    defaultValue: [],
  });

  protected readonly totalUnidades = computed(() =>
    this.productos.value().reduce((total, producto) => total + producto.stock, 0),
  );

  protected readonly valorInventario = computed(() =>
    this.productos.value().reduce((total, producto) => total + producto.precio * producto.stock, 0),
  );

  protected readonly grafica = computed(() => {
    const productos = [...this.productos.value()]
      .sort((a, b) => a.stock - b.stock || a.nombre.localeCompare(b.nombre))
      .slice(0, 8)
      .sort((a, b) => a.nombre.localeCompare(b.nombre));
    const maxStock = Math.max(0, ...productos.map((producto) => producto.stock));
    const maxEje = Math.max(4, Math.ceil(maxStock / 4) * 4);
    const xInicio = 80;
    const xFin = 746;
    const yInicio = 24;
    const yFin = 220;
    const puntos: PuntoGrafica[] = productos.map((producto, index) => {
      const x =
        productos.length === 1
          ? (xInicio + xFin) / 2
          : xInicio + (index * (xFin - xInicio)) / (productos.length - 1);
      const y = yFin - (Math.max(0, producto.stock) / maxEje) * (yFin - yInicio);

      return {
        id: producto.id,
        x,
        y,
        stock: producto.stock,
        nombre: producto.nombre,
        etiqueta:
          producto.nombre.length > 13 ? `${producto.nombre.slice(0, 12)}…` : producto.nombre,
      };
    });

    return {
      puntos,
      linea: puntos
        .map((punto, index) => `${index === 0 ? 'M' : 'L'} ${punto.x} ${punto.y}`)
        .join(' '),
      area: puntos.length
        ? `M ${puntos[0].x} ${yFin} ${puntos.map((punto) => `L ${punto.x} ${punto.y}`).join(' ')} L ${puntos[puntos.length - 1].x} ${yFin} Z`
        : '',
      marcas: Array.from({ length: 5 }, (_, index) => ({
        valor: Math.round(maxEje - (index * maxEje) / 4),
        y: yInicio + (index * (yFin - yInicio)) / 4,
      })),
    };
  });
}
