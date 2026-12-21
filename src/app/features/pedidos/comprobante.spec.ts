import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { afterEach, vi } from 'vitest';
import { AuthService } from '../../core/services/auth-service';
import { ComprobanteService } from './comprobante.service';
import { Comprobante } from './comprobante';
import { PedidosApi } from './pedidos-api';

describe('Comprobante', () => {
  let fixture: ComponentFixture<Comprobante>;
  let descargar: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    descargar = vi.fn(() => Promise.resolve());
    await TestBed.configureTestingModule({
      imports: [Comprobante],
      providers: [
        provideRouter([]),
        {
          provide: PedidosApi,
          useValue: {
            obtenerMio: vi.fn(() =>
              of({
                id: 35,
                usuario_id: 8,
                total: 39.95,
                estado: 'pagado',
                creado_en: '2026-12-21T16:00:00',
                items: [
                  {
                    producto_id: 8,
                    nombre_producto: 'Teclado mecánico',
                    precio_unitario: 39.95,
                    cantidad: 1,
                    subtotal: 39.95,
                  },
                ],
              }),
            ),
          },
        },
        {
          provide: AuthService,
          useValue: {
            usuario: signal({
              id: 8,
              nombre: 'Lucía',
              apellido: 'Torres',
              email: 'lucia@example.test',
            }).asReadonly(),
          },
        },
        { provide: ComprobanteService, useValue: { descargar } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Comprobante);
    fixture.componentRef.setInput('id', '35');
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => vi.restoreAllMocks());

  it('displays the receipt without downloading the PDF automatically', () => {
    expect(fixture.nativeElement.textContent).toContain('Comprobante de compra');
    expect(fixture.nativeElement.textContent).toContain('Teclado mecánico');
    expect(descargar).not.toHaveBeenCalled();
  });

  it('downloads the PDF only when the user requests it', async () => {
    const button = fixture.nativeElement.querySelector(
      '.comprobante-download',
    ) as HTMLButtonElement;
    button.click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(descargar).toHaveBeenCalledWith(
      expect.objectContaining({ id: 35 }),
      'Lucía Torres',
    );
    expect(fixture.nativeElement.textContent).toContain('se descargó correctamente');
  });
});
