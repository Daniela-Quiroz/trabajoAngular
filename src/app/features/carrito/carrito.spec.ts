import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of } from 'rxjs';
import { afterEach, vi } from 'vitest';
import { CarritoService, ItemCarrito } from '../../core/services/carrito.service';
import { PedidosApi } from '../pedidos/pedidos-api';
import { Carrito } from './carrito';

describe('Carrito', () => {
  let component: Carrito;
  let fixture: ComponentFixture<Carrito>;
  let items: ReturnType<typeof signal<ItemCarrito[]>>;
  let api: { crear: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    items = signal<ItemCarrito[]>([
      {
        producto: {
          id: 8,
          nombre: 'Teclado mecánico',
          precio: 39.95,
          stock: 4,
          descripcion: 'Compacto',
          categoria: 'Accesorios',
          imagen_url: null,
        },
        cantidad: 1,
      },
    ]);
    api = {
      crear: vi.fn(() =>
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
    };
    await TestBed.configureTestingModule({
      imports: [Carrito],
      providers: [
        provideRouter([]),
        {
          provide: CarritoService,
          useValue: {
            items,
            cantidadTotal: () => items().reduce((total, item) => total + item.cantidad, 0),
            total: () =>
              items().reduce((total, item) => total + item.producto.precio * item.cantidad, 0),
            vacio: () => items().length === 0,
            cantidadDe: (id: number) =>
              items().find((item) => item.producto.id === id)?.cantidad ?? 0,
            cambiarCantidad: (id: number, cantidad: number) =>
              items.update((actuales) =>
                actuales.map((item) =>
                  item.producto.id === id ? { ...item, cantidad } : item,
                ),
              ),
            quitar: (id: number) =>
              items.update((actuales) => actuales.filter((item) => item.producto.id !== id)),
            vaciar: () => items.set([]),
          },
        },
        { provide: PedidosApi, useValue: api },
      ],
    }).compileComponents();

    const router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture = TestBed.createComponent(Carrito);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => vi.restoreAllMocks());

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('lets the user increase and decrease an item quantity', () => {
    const increase = fixture.nativeElement.querySelector(
      'button[aria-label="Agregar una unidad"]',
    ) as HTMLButtonElement;
    const decrease = fixture.nativeElement.querySelector(
      'button[aria-label="Quitar una unidad"]',
    ) as HTMLButtonElement;

    increase.click();
    fixture.detectChanges();
    expect(items()[0].cantidad).toBe(2);
    expect(fixture.nativeElement.querySelector('.carrito-subtotal').textContent).toContain('79.90');

    decrease.click();
    fixture.detectChanges();
    expect(items()[0].cantidad).toBe(1);
  });

  it('lets the user remove a product from the cart', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    (fixture.nativeElement.querySelector('.btn-quitar') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(items()).toEqual([]);
    expect(fixture.nativeElement.querySelector('.carrito-empty')).not.toBeNull();
  });

  it('shows the receipt page after the order is created without downloading the PDF', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    (fixture.nativeElement.querySelector('.btn-confirmar') as HTMLButtonElement).click();
    await Promise.resolve();
    fixture.detectChanges();

    expect(api.crear).toHaveBeenCalled();
    expect(TestBed.inject(Router).navigate).toHaveBeenCalledWith([
      '/mis_pedidos',
      35,
      'comprobante',
    ]);
    expect(items()).toEqual([]);
  });
});
