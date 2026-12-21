import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { AuthService } from '../../../core/services/auth-service';
import { Producto } from '../producto';
import { ProductosApi } from '../productos-api';
import { ProductoDetalle } from './producto-detalle';

describe('ProductoDetalle', () => {
  let fixture: ComponentFixture<ProductoDetalle>;
  let esAdmin: boolean;

  const producto: Producto = {
    id: 1,
    nombre: 'Teclado',
    categoria: 'Accesorios',
    precio: 25,
    stock: 12,
    descripcion: null,
    imagen_url: null,
  };

  beforeEach(async () => {
    esAdmin = false;
    await TestBed.configureTestingModule({
      imports: [ProductoDetalle],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { esAdministrador: () => esAdmin } },
        { provide: ProductosApi, useValue: { obtener: () => of(producto) } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductoDetalle);
    fixture.componentRef.setInput('id', '1');
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('lets a user view product details without an edit button', () => {
    expect(fixture.nativeElement.textContent).toContain('Teclado');
    expect(fixture.nativeElement.querySelector('a[href="/productos/1/editar"]')).toBeNull();
  });

  it('shows the edit button to an administrator', async () => {
    esAdmin = true;
    const adminFixture = TestBed.createComponent(ProductoDetalle);
    adminFixture.componentRef.setInput('id', '1');
    await adminFixture.whenStable();
    adminFixture.detectChanges();

    expect(adminFixture.nativeElement.querySelector('a[href="/productos/1/editar"]')).not.toBeNull();
    adminFixture.destroy();
  });
});
