import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { AuthService } from '../../core/services/auth-service';
import { Producto } from '../../features/productos/producto';
import { ProductosApi } from '../../features/productos/productos-api';
import { UsuariosApi } from '../../features/usuarios/usuarios-api';
import { Inicio } from './inicio';

describe('Inicio', () => {
  let fixture: ComponentFixture<Inicio>;
  let permisos: Set<string>;
  let listarProductos: ReturnType<typeof vi.fn>;
  let listarUsuarios: ReturnType<typeof vi.fn>;

  const productos: Producto[] = [
    {
      id: 1,
      nombre: 'Teclado',
      categoria: 'Accesorios',
      precio: 25,
      stock: 12,
      descripcion: null,
      imagen_url: null,
    },
    {
      id: 2,
      nombre: 'Papel',
      categoria: 'Oficina',
      precio: 5,
      stock: 5,
      descripcion: null,
      imagen_url: null,
    },
  ];

  beforeEach(async () => {
    permisos = new Set(['', 'productos', 'usuarios', 'roles']);
    listarProductos = vi.fn(() => of(productos));
    listarUsuarios = vi.fn(() => of([]));

    await TestBed.configureTestingModule({
      imports: [Inicio],
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: { puedeVer: (pantalla: string) => permisos.has(pantalla) },
        },
        { provide: ProductosApi, useValue: { listar: listarProductos } },
        { provide: UsuariosApi, useValue: { listar: listarUsuarios } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Inicio);
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('shows product stock in the dashboard chart for an administrator', () => {
    const labels = fixture.nativeElement.querySelectorAll(
      'circle.dashboard-punto title',
    ) as NodeListOf<SVGTitleElement>;

    expect(labels.item(0)?.textContent).toBe('Papel: 5 unidades');
    expect(labels.item(1)?.textContent).toBe('Teclado: 12 unidades');
  });

  it('shows only the welcome screen and makes no API requests for a user', async () => {
    permisos = new Set();
    listarProductos.mockClear();
    listarUsuarios.mockClear();

    const userFixture = TestBed.createComponent(Inicio);
    await userFixture.whenStable();
    userFixture.detectChanges();

    expect(userFixture.nativeElement.querySelector('.dashboard-metrica')).toBeNull();
    expect(userFixture.nativeElement.querySelector('.dashboard-grafica')).toBeNull();
    expect(userFixture.nativeElement.querySelectorAll('.dashboard-acciones a').length).toBe(0);
    expect(listarProductos).not.toHaveBeenCalled();
    expect(listarUsuarios).not.toHaveBeenCalled();
    userFixture.destroy();
  });
});
