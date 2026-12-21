import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { afterEach } from 'vitest';
import { environment } from '../../../environments/environments';
import { Tienda } from './tienda';

describe('Tienda', () => {
  let component: Tienda;
  let fixture: ComponentFixture<Tienda>;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Tienda],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(Tienda);
    component = fixture.componentInstance;
    fixture.detectChanges();
    http.expectOne(`${environment.apiUrl}/tienda/productos`).flush(
      Array.from({ length: 6 }, (_, index) => ({
        id: 8 + index,
        nombre: index === 0 ? 'Teclado mecánico' : `Producto ${index + 1}`,
        precio: 39.95 + index,
        stock: 4,
        descripcion: 'Compacto y silencioso',
        categoria: index % 2 ? 'Tecnología' : 'Accesorios',
      })),
    );
    await fixture.whenStable();
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('opens the cart from the store instead of the sidebar', () => {
    const cartLink = fixture.nativeElement.querySelector('.tienda-cart-button') as HTMLAnchorElement;
    expect(cartLink.getAttribute('href')).toBe('/carrito');
    expect(fixture.nativeElement.querySelector('app-sidebar')).toBeNull();
  });

  it('displays the redesigned product card and adds its item to the linked cart', () => {
    const card = fixture.nativeElement.querySelector('.tienda-product-card') as HTMLElement;
    expect(card.textContent).toContain('Teclado mecánico');
    expect(card.querySelector('.product-art-object')).not.toBeNull();
    expect(card.textContent).toContain('Pocas unidades');

    (card.querySelector('.product-add-button') as HTMLButtonElement).click();
    fixture.detectChanges();

    expect(card.textContent).toContain('1 en tu carrito');
    expect((fixture.nativeElement.querySelector('.tienda-cart-count') as HTMLElement).textContent).toContain('1');
  });

  it('renders the product carousel with navigation arrows and product indicators', () => {
    expect(fixture.nativeElement.querySelector('.tienda-carousel-previous')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('.tienda-carousel-next')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('.tienda-product-grid').getAttribute('role')).toBe('region');
    expect(fixture.nativeElement.querySelectorAll('.tienda-carousel-dots button')).toHaveLength(6);
  });
});
