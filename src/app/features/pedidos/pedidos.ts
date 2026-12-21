import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { ESTADOS_PEDIDO, Pedido } from './pedido';
import { PedidosApi } from './pedidos-api';
import { CarritoService, ItemCarrito } from '../../core/services/carrito.service';

@Component({
  selector: 'app-pedidos',
  imports: [CurrencyPipe, DatePipe, RouterLink],
  templateUrl: './pedidos.html',
})
export class Pedidos {
  private readonly api = inject(PedidosApi);
  protected readonly carrito = inject(CarritoService);

  protected readonly pedidos = rxResource({
    stream: () => this.api.mios(),
    defaultValue: [],
  });

  protected readonly estados = ESTADOS_PEDIDO;
  protected readonly abierto = signal<number | null>(null);

  protected readonly totalGastado = computed(() =>
    this.pedidos
      .value()
      .filter((p) => p.estado !== 'cancelado')
      .reduce((suma, p) => suma + Number(p.total), 0),
  );

  protected readonly totalUnidades = computed(() =>
    this.pedidos
      .value()
      .reduce((total, pedido) => total + this.unidades(pedido), 0),
  );

  protected readonly pedidosActivos = computed(() =>
    this.pedidos
      .value()
      .filter((pedido) => pedido.estado === 'pagado' || pedido.estado === 'enviado')
      .length,
  );

  protected readonly pedidosEntregados = computed(() =>
    this.pedidos.value().filter((pedido) => pedido.estado === 'entregado').length,
  );

  protected alternar(id: number): void {
    this.abierto.update((actual) => (actual === id ? null : id));
  }

  protected unidades(pedido: Pedido): number {
    return pedido.items.reduce((suma, item) => suma + item.cantidad, 0);
  }

  protected subtotalCarrito(item: ItemCarrito): number {
    return Number(item.producto.precio) * item.cantidad;
  }
}