import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { AuthService } from '../../../core/services/auth-service';
import { ProductosApi } from '../productos-api';
import { ProductoForm } from './producto-form';

describe('ProductoForm', () => {
  let component: ProductoForm;
  let fixture: ComponentFixture<ProductoForm>;
  let esAdmin: boolean;
  let api: { subirImagen: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    esAdmin = false;
    api = {
      subirImagen: vi.fn(() => of({ imagen_url: '/media/productos/teclado.png' })),
    };
    await TestBed.configureTestingModule({
      imports: [ProductoForm],
      providers: [
        provideRouter([]),
        { provide: ProductosApi, useValue: api },
        { provide: AuthService, useValue: { esAdministrador: () => esAdmin } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductoForm);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('only shows the product image uploader to administrators', async () => {
    expect(fixture.nativeElement.querySelector('input[type="file"]')).toBeNull();

    esAdmin = true;
    const adminFixture = TestBed.createComponent(ProductoForm);
    await adminFixture.whenStable();
    adminFixture.detectChanges();

    expect(adminFixture.nativeElement.querySelector('input[type="file"]')).not.toBeNull();
    adminFixture.destroy();
  });

  it('uploads a selected image and displays its preview', async () => {
    esAdmin = true;
    const adminFixture = TestBed.createComponent(ProductoForm);
    await adminFixture.whenStable();
    adminFixture.detectChanges();

    const file = new File(['image'], 'teclado.png', { type: 'image/png' });
    const input = adminFixture.nativeElement.querySelector('input[type="file"]') as HTMLInputElement;
    Object.defineProperty(input, 'files', { value: [file] });
    input.dispatchEvent(new Event('change'));
    adminFixture.detectChanges();

    expect(api.subirImagen).toHaveBeenCalledWith(file);
    expect(adminFixture.nativeElement.querySelector('.producto-imagen-preview').getAttribute('src'))
      .toBe('http://127.0.0.1:8000/media/productos/teclado.png');
    adminFixture.destroy();
  });
});
