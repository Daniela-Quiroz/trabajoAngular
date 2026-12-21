import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { afterEach } from 'vitest';
import { CarritoService } from '../../core/services/carrito.service';
import { environment } from '../../../environments/environments';
import { Pedidos } from './pedidos';

describe('Pedidos', () => {
  let component: Pedidos;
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
          provide: CarritoService,
          useValue: {
            items: signal([
              {
                producto: {
                  id: 8,
                  nombre: 'Teclado mecánico',
                  precio: 39.95,
                  stock: 5,
                  descripcion: 'Compacto',
                  categoria: 'Accesorios',
                },
                cantidad: 2,
              },
            ]),
            cantidadTotal: () => 2,
            total: () => 79.9,
            vacio: () => false,
          },
        },
      ],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(Pedidos);
    component = fixture.componentInstance;
    fixture.detectChanges();
    http.expectOne(`${environment.apiUrl}/pedidos/mios`).flush([]);
    await fixture.whenStable();
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows cart contents as pending until they are confirmed as an order', () => {
    const pendingCart = fixture.nativeElement.querySelector('.pedido-carrito') as HTMLElement;

    expect(pendingCart.textContent).toContain('Teclado mecánico');
    expect(pendingCart.textContent).toContain('$79.90');
    expect(pendingCart.textContent).toContain('Pendiente de confirmar');
    expect(fixture.nativeElement.querySelector('.pedidos-empty')).not.toBeNull();
  });

  it('renders each confirmed order as an individual card', async () => {
    const cardFixture = TestBed.createComponent(Pedidos);
    cardFixture.detectChanges();
    http.expectOne(`${environment.apiUrl}/pedidos/mios`).flush([
      {
        id: 21,
        usuario_id: 8,
        total: 25,
        estado: 'pagado',
        creado_en: '2026-12-20T14:00:00',
        items: [
          {
            producto_id: 12,
            nombre_producto: 'Audífonos',
            precio_unitario: 25,
            cantidad: 1,
            subtotal: 25,
          },
        ],
      },
    ]);
    await cardFixture.whenStable();
    cardFixture.detectChanges();

    const cards = cardFixture.nativeElement.querySelectorAll('.pedidos-list > .pedido-row');
    expect(cards).toHaveLength(1);
    expect(cards[0].textContent).toContain('Pedido #21');
    expect(cards[0].textContent).toContain('Pagado');
    cardFixture.destroy();
  });
});
