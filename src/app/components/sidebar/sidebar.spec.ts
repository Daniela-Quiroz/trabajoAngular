import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from '../../core/services/auth-service';
import { Sidebar } from './sidebar';

describe('Sidebar', () => {
  let component: Sidebar;
  let fixture: ComponentFixture<Sidebar>;
  let permisos: Set<string>;
  let esAdmin: boolean;

  beforeEach(async () => {
    permisos = new Set(['productos']);
    esAdmin = false;
    await TestBed.configureTestingModule({
      imports: [Sidebar],
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: {
            puedeVer: (pantalla: string) => permisos.has(pantalla),
            esAdministrador: () => esAdmin,
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Sidebar);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('only displays screens permitted by the current role', () => {
    fixture.detectChanges();

    const links = Array.from(
      fixture.nativeElement.querySelectorAll('ul a'),
    ) as HTMLAnchorElement[];
    expect(links.map((link) => link.textContent?.trim())).toEqual(['Productos']);
    expect(links[0].getAttribute('href')).toBe('/productos');
  });

  it('shows Inicio only to administrators, even without the empty screen permission', () => {
    permisos = new Set(['']);
    const userFixture = TestBed.createComponent(Sidebar);
    userFixture.detectChanges();
    expect(userFixture.nativeElement.querySelector('a[href="/inicio"]')).toBeNull();
    userFixture.destroy();

    esAdmin = true;
    permisos.clear();
    const adminFixture = TestBed.createComponent(Sidebar);
    adminFixture.detectChanges();

    const links = Array.from(
      adminFixture.nativeElement.querySelectorAll('ul a'),
    ) as HTMLAnchorElement[];
    expect(links.map((link) => link.textContent?.trim())).toEqual([
      'Inicio',
      'Todos los pedidos',
    ]);
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/inicio',
      '/pedidos',
    ]);
    adminFixture.destroy();
  });

  it('shows the store and orders for a role with store permission, not a cart link', () => {
    permisos = new Set(['tienda']);
    const storeFixture = TestBed.createComponent(Sidebar);
    storeFixture.detectChanges();

    const links = Array.from(
      storeFixture.nativeElement.querySelectorAll('ul a'),
    ) as HTMLAnchorElement[];
    expect(links.map((link) => link.textContent?.trim())).toEqual([
      'Tienda',
      'Mis pedidos',
    ]);
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/tienda',
      '/mis_pedidos',
    ]);
    expect(storeFixture.nativeElement.querySelector('a[href="/carrito"]')).toBeNull();
    storeFixture.destroy();
  });

  it('does not show the global orders link to non-administrators', () => {
    permisos = new Set(['tienda']);
    const storeFixture = TestBed.createComponent(Sidebar);
    storeFixture.detectChanges();

    expect(storeFixture.nativeElement.querySelector('a[href="/pedidos"]')).toBeNull();
    expect(storeFixture.nativeElement.querySelector('a[href="/mis_pedidos"]')).not.toBeNull();
    storeFixture.destroy();
  });
});
