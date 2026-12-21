import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { RolForm } from './rol-form';
import { environment } from '../../../../environments/environments';

describe('RolForm', () => {
  let component: RolForm;
  let fixture: ComponentFixture<RolForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RolForm],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(RolForm);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('explains when a role with the same name already exists', () => {
    const http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();

    const nombre = fixture.nativeElement.querySelector('#nombre') as HTMLSelectElement;
    nombre.value = 'admin';
    nombre.dispatchEvent(new Event('change'));

    const permisoInicio = fixture.nativeElement.querySelector(
      'input[type="checkbox"]',
    ) as HTMLInputElement;
    permisoInicio.checked = true;
    permisoInicio.dispatchEvent(new Event('change'));

    const form = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();

    const request = http.expectOne(`${environment.apiUrl}/roles`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      nombre: 'admin',
      descripcion: null,
      pantallas: [''],
    });
    request.flush({ detail: 'Ya existe el rol' }, { status: 409, statusText: 'Conflict' });
    fixture.detectChanges();

    expect(nombre.options.length).toBe(3);
    expect(nombre.options[1].textContent).toContain('Administrador');
    expect(fixture.nativeElement.querySelector('[role="alert"]')?.textContent).toContain(
      'Ya existe un rol con ese nombre',
    );
  });
});