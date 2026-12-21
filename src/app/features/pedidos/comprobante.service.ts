import { Injectable } from '@angular/core';
import { Pedido } from './pedido';

@Injectable({ providedIn: 'root' })
export class ComprobanteService {
  async descargar(pedido: Pedido, cliente: string): Promise<void> {
    const { descargarComprobante } = await import('./comprobante-pdf');
    descargarComprobante(pedido, cliente);
  }
}
