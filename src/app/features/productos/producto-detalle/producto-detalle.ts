import { CurrencyPipe } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth-service';
import { ProductosApi } from '../productos-api';

@Component({
  selector: 'app-producto-detalle',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './producto-detalle.html',
  styleUrl: './producto-detalle.scss',
})
export class ProductoDetalle {
  private readonly api = inject(ProductosApi);
  protected readonly auth = inject(AuthService);

  readonly id = input.required<string>();

  protected readonly producto = rxResource({
    params: () => Number(this.id()),
    stream: ({ params: id }) => this.api.obtener(id),
  });
}