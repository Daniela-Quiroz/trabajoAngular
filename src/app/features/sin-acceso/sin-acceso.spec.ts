import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SinAcceso } from './sin-acceso';

describe('SinAcceso', () => {
  let fixture: ComponentFixture<SinAcceso>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SinAcceso],
    }).compileComponents();

    fixture = TestBed.createComponent(SinAcceso);
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('shows an access-denied error for a user without permission', () => {
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('No tiene acceso a esta pantalla');
  });
});
