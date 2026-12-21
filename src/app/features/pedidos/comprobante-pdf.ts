import { jsPDF } from 'jspdf';
import { Pedido } from './pedido';

const MARGEN = 18;

function dibujarEncabezadoTabla(documento: jsPDF, y: number): number {
  documento.setFillColor(126, 34, 206);
  documento.roundedRect(MARGEN, y - 6, 174, 11, 2, 2, 'F');
  documento.setFont('helvetica', 'bold');
  documento.setFontSize(9);
  documento.setTextColor(255, 255, 255);
  documento.text('Producto', MARGEN + 3, y + 1);
  documento.text('Precio', 112, y + 1, { align: 'right' });
  documento.text('Cantidad', 143, y + 1, { align: 'right' });
  documento.text('Subtotal', 189, y + 1, { align: 'right' });
  documento.setTextColor(65, 34, 79);
  documento.setFont('helvetica', 'normal');
  return y + 12;
}

export function crearComprobantePdf(pedido: Pedido, cliente: string): jsPDF {
  const documento = new jsPDF();
  const ancho = documento.internal.pageSize.getWidth();
  const alto = documento.internal.pageSize.getHeight();
  const fecha = new Date(pedido.creado_en);

  documento.setFillColor(126, 34, 206);
  documento.rect(0, 0, ancho, 42, 'F');
  documento.setTextColor(255, 255, 255);
  documento.setFont('helvetica', 'bold');
  documento.setFontSize(20);
  documento.text('COMPROBANTE DE COMPRA', MARGEN, 20);
  documento.setFont('helvetica', 'normal');
  documento.setFontSize(10);
  documento.text(`Pedido #${pedido.id}`, MARGEN, 30);
  documento.text(
    `Fecha: ${Number.isNaN(fecha.getTime()) ? pedido.creado_en : fecha.toLocaleString('es')}`,
    ancho - MARGEN,
    30,
    { align: 'right' },
  );

  documento.setTextColor(65, 34, 79);
  documento.setFontSize(11);
  documento.text(`Cliente: ${cliente || 'Usuario'}`, MARGEN, 55);
  documento.setFontSize(9);
  documento.setTextColor(117, 97, 127);
  documento.text('Detalle de los productos comprados', MARGEN, 64);

  let y = dibujarEncabezadoTabla(documento, 77);
  documento.setFontSize(9);

  for (const item of pedido.items) {
    const nombre = documento.splitTextToSize(item.nombre_producto, 82) as string[];
    const altoFila = Math.max(10, nombre.length * 5 + 4);
    if (y + altoFila > alto - 42) {
      documento.addPage();
      y = dibujarEncabezadoTabla(documento, 22);
    }

    documento.setDrawColor(232, 220, 240);
    documento.line(MARGEN, y + altoFila - 2, ancho - MARGEN, y + altoFila - 2);
    documento.text(nombre, MARGEN + 3, y + 4);
    documento.text(`$${Number(item.precio_unitario).toFixed(2)}`, 112, y + 4, {
      align: 'right',
    });
    documento.text(String(item.cantidad), 143, y + 4, { align: 'right' });
    documento.text(`$${Number(item.subtotal).toFixed(2)}`, 189, y + 4, {
      align: 'right',
    });
    y += altoFila;
  }

  if (y + 27 > alto - 18) {
    documento.addPage();
    y = 24;
  }

  y += 7;
  documento.setFont('helvetica', 'bold');
  documento.setFontSize(12);
  documento.setTextColor(126, 34, 206);
  documento.text(`TOTAL: $${Number(pedido.total).toFixed(2)}`, ancho - MARGEN, y, {
    align: 'right',
  });
  documento.setFont('helvetica', 'normal');
  documento.setFontSize(9);
  documento.setTextColor(117, 97, 127);
  documento.text('Gracias por tu compra.', MARGEN, Math.min(y + 12, alto - 12));
  return documento;
}

export function descargarComprobante(pedido: Pedido, cliente: string): void {
  crearComprobantePdf(pedido, cliente).save(`comprobante-pedido-${pedido.id}.pdf`);
}
