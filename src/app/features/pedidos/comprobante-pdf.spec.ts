import { describe, expect, it } from 'vitest';
import { Pedido } from './pedido';
import { crearComprobantePdf } from './comprobante-pdf';

describe('crearComprobantePdf', () => {
  it('creates a PDF with the purchased product, unit price, quantity, and total', () => {
    const pedido: Pedido = {
      id: 35,
      usuario_id: 8,
      total: 79.9,
      estado: 'pagado',
      creado_en: '2026-12-21T16:00:00',
      items: [
        {
          producto_id: 8,
          nombre_producto: 'Teclado mecánico',
          precio_unitario: 39.95,
          cantidad: 2,
          subtotal: 79.9,
        },
      ],
    };

    const pdf = crearComprobantePdf(pedido, 'Lucía Torres');
    const contenido = pdf.output();

    expect(contenido).toContain('Teclado mecánico');
    expect(contenido).toContain('$39.95');
    expect(contenido).toContain('(2)');
    expect(contenido).toContain('$79.90');
  });
});
