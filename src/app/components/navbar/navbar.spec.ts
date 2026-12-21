import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { AuthService } from '../../core/services/auth-service';
import { Navbar } from './navbar';

describe('Navbar', () => {
  let component: Navbar;
  let fixture: ComponentFixture<Navbar>;
  const cerrarSesion = vi.fn();
  const usuario = () => ({ rol: 'usuarios' });

  beforeEach(async () => {
    cerrarSesion.mockClear();
    await TestBed.configureTestingModule({
      imports: [Navbar],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { cerrarSesion, usuario } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Navbar);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('does not render placeholder notifications', () => {
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.fa-bell')).toBeNull();
  });

  it('shows the signed-in role without allowing role switching', () => {
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.navbar-role')?.textContent).toContain('Usuario');
    expect(fixture.nativeElement.querySelector('.navbar-role-menu')).toBeNull();
  });

  it('switches between light and dark themes', () => {
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('.navbar-theme-toggle') as HTMLButtonElement;

    button.click();
    fixture.detectChanges();
    expect(document.documentElement.classList.contains('tema-oscuro')).toBe(true);
    expect(button.getAttribute('aria-pressed')).toBe('true');

    button.click();
    fixture.detectChanges();
    expect(document.documentElement.classList.contains('tema-oscuro')).toBe(false);
    expect(button.getAttribute('aria-pressed')).toBe('false');
  });

  it('lets the user close the session from the top bar', () => {
    fixture.detectChanges();
    fixture.nativeElement.querySelector('.navbar-role').click();
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('.navbar-logout') as HTMLButtonElement;

    button.click();

    expect(cerrarSesion).toHaveBeenCalledTimes(1);
  });
});
