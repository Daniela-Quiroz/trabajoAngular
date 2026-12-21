import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth-service';
import { ComprobanteService } from './comprobante.service';
import { ESTADOS_PEDIDO, Pedido } from './pedido';
import { PedidosApi } from './pedidos-api';

@Component({
  selector: 'app-comprobante',
  imports: [CurrencyPipe, DatePipe, RouterLink],
  templateUrl: './comprobante.html',
  styleUrl: './comprobante.css',
})
export class Comprobante implements OnInit {
  readonly id = input<string>();

  private readonly api = inject(PedidosApi);
  private readonly auth = inject(AuthService);
  private readonly comprobante = inject(ComprobanteService);

  protected readonly pedido = signal<Pedido | null>(null);
  protected readonly cargando = signal(true);
  protected readonly errorCarga = signal(false);
  protected readonly descargando = signal(false);
  protected readonly errorDescarga = signal(false);
  protected readonly descargaLista = signal(false);
  protected readonly estados = ESTADOS_PEDIDO;

  protected readonly usuario = this.auth.usuario;

  ngOnInit(): void {
    const id = Number(this.id());
    if (!Number.isSafeInteger(id) || id < 1) {
      this.cargando.set(false);
      this.errorCarga.set(true);
      return;
    }

    this.api.obtenerMio(id).subscribe({
      next: (pedido) => {
        this.pedido.set(pedido);
        this.cargando.set(false);
      },
      error: () => {
        this.errorCarga.set(true);
        this.cargando.set(false);
      },
    });
  }

  protected numeroPedido(id: number): string {
    return String(id).padStart(8, '0');
  }

  protected async descargarPdf(): Promise<void> {
    const pedido = this.pedido();
    if (!pedido || this.descargando()) return;

    const usuario = this.usuario();
    const cliente = [usuario?.nombre, usuario?.apellido].filter(Boolean).join(' ');
    this.descargando.set(true);
    this.errorDescarga.set(false);
    this.descargaLista.set(false);

    try {
      await this.comprobante.descargar(pedido, cliente);
      this.descargaLista.set(true);
    } catch {
      this.errorDescarga.set(true);
    } finally {
      this.descargando.set(false);
    }
  }
}
