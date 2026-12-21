import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { afterEach } from 'vitest';
import { CarritoService } from '../../core/services/carrito.service';
import { environment } from '../../../environments/environments';
import { Pedidos } from './pedidos';

describe('Pedidos administrator summary', () => {
  let fixture: ComponentFixture<Pedidos>;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Pedidos],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { data: { todos: true } } },
        },
        {
          provide: CarritoService,
          useValue: {
            items: signal([]),
            cantidadTotal: () => 0,
            total: () => 0,
            vacio: () => true,
          },
        },
      ],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(Pedidos);
    fixture.detectChanges();
    http.expectOne(`${environment.apiUrl}/pedidos/todos`).flush([
      {
        id: 21,
        usuario_id: 8,
        nombre_cliente: 'Ana',
        apellido_cliente: 'Prueba',
        email_cliente: 'ana@example.test',
        total: 50,
        estado: 'pagado',
        creado_en: '2026-12-20T14:00:00',
        items: [
          {
            producto_id: 12,
            nombre_producto: 'Audífonos',
            precio_unitario: 25,
            cantidad: 2,
            subtotal: 50,
          },
        ],
      },
      {
        id: 22,
        usuario_id: 9,
        nombre_cliente: 'Luis',
        apellido_cliente: 'Prueba',
        email_cliente: 'luis@example.test',
        total: 80,
        estado: 'entregado',
        creado_en: '2026-12-21T14:00:00',
        items: [
          {
            producto_id: 12,
            nombre_producto: 'Audífonos',
            precio_unitario: 25,
            cantidad: 2,
            subtotal: 50,
          },
          {
            producto_id: 13,
            nombre_producto: 'Mouse',
            precio_unitario: 10,
            cantidad: 3,
            subtotal: 30,
          },
        ],
      },
      {
        id: 23,
        usuario_id: 10,
        total: 100,
        estado: 'cancelado',
        creado_en: '2026-12-21T15:00:00',
        items: [
          {
            producto_id: 14,
            nombre_producto: 'Monitor',
            precio_unitario: 10,
            cantidad: 10,
            subtotal: 100,
          },
        ],
      },
    ]);
    await fixture.whenStable();
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  it('shows the product with the highest sold quantity across non-cancelled orders', () => {
    const metrics = fixture.nativeElement.querySelector('.pedidos-metrics') as HTMLElement;

    expect(metrics.textContent).toContain('Producto más vendido');
    expect(metrics.textContent).toContain('Audífonos');
    expect(metrics.textContent).toContain('4 unidades vendidas');
    expect(metrics.textContent).not.toContain('Monitor');
  });
});
