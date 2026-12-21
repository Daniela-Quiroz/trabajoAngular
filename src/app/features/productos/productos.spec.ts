import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { AuthService } from '../../core/services/auth-service';
import { Producto } from './producto';
import { ProductosApi } from './productos-api';
import { Productos } from './productos';

describe('Productos', () => {
  let fixture: ComponentFixture<Productos>;
  let esAdmin: boolean;
  let api: { listar: ReturnType<typeof vi.fn>; eliminar: ReturnType<typeof vi.fn> };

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
    api = {
      listar: vi.fn(() => of([producto])),
      eliminar: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [Productos],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { esAdministrador: () => esAdmin } },
        { provide: ProductosApi, useValue: api },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Productos);
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('lets a user view product details without edit controls', () => {
    expect(fixture.nativeElement.querySelector('a[href="/productos/nuevo"]')).toBeNull();
    expect(fixture.nativeElement.querySelector('[aria-label="Ver detalle de Teclado"]')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('[aria-label="Editar Teclado"]')).toBeNull();
    expect(fixture.nativeElement.querySelector('[aria-label="Eliminar Teclado"]')).toBeNull();
  });

  it('shows product creation and editing controls to an administrator', async () => {
    esAdmin = true;
    const adminFixture = TestBed.createComponent(Productos);
    await adminFixture.whenStable();
    adminFixture.detectChanges();

    expect(adminFixture.nativeElement.querySelector('a[href="/productos/nuevo"]')).not.toBeNull();
    expect(adminFixture.nativeElement.querySelector('[aria-label="Editar Teclado"]')).not.toBeNull();
    expect(adminFixture.nativeElement.querySelector('[aria-label="Eliminar Teclado"]')).not.toBeNull();
    adminFixture.destroy();
  });
});
