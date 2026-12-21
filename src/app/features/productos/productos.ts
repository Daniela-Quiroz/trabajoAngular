import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ProductosApi } from './productos-api';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Producto, ProductoInput } from './producto';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth-service';

@Component({
  selector: 'app-productos',
  imports: [CurrencyPipe, ReactiveFormsModule, RouterLink],
  templateUrl: './productos.html',
  styleUrl: './productos.scss',
})
export class Productos {
  private readonly api = inject(ProductosApi);
  private readonly fb = inject(NonNullableFormBuilder);
  protected readonly auth = inject(AuthService);

  protected readonly productos = rxResource({
    stream: () => this.api.listar(),
    defaultValue: [],
  });

  protected readonly paginaActual = signal(1);
  protected readonly totalPaginas = computed(() =>
    Math.max(1, Math.ceil(this.productos.value().length / 10)),
  );
  protected readonly paginaActualVisible = computed(() =>
    Math.min(this.paginaActual(), this.totalPaginas()),
  );
  protected readonly paginas = computed(() =>
    Array.from({ length: this.totalPaginas() }, (_, index) => index + 1),
  );
  protected readonly productosPaginados = computed(() => {
    const inicio = (this.paginaActualVisible() - 1) * 10;
    return this.productos.value().slice(inicio, inicio + 10);
  });
  protected readonly primerResultado = computed(() =>
    this.productos.value().length === 0 ? 0 : (this.paginaActualVisible() - 1) * 10 + 1,
  );
  protected readonly ultimoResultado = computed(() =>
    Math.min(this.paginaActualVisible() * 10, this.productos.value().length),
  );

  protected readonly eliminandoId = signal<number | null>(null);

  protected cambiarPagina(pagina: number): void {
    if (Number.isInteger(pagina) && pagina >= 1 && pagina <= this.totalPaginas()) {
      this.paginaActual.set(pagina);
    }
  }

  protected eliminar(producto: Producto): void {
    if (!confirm('Elminar "${producto.nombre}" Esta accion no se puede deshacer')) {
      return;
    }

    this.eliminandoId.set(producto.id);
    this.api.eliminar(producto.id).subscribe({
      next: () => {
        this.eliminandoId.set(null);
        this.productos.reload();
      },
      error: () => {
        this.eliminandoId.set(null);
        alert('No se pudo eliminar');
      },
    });
  }
}
