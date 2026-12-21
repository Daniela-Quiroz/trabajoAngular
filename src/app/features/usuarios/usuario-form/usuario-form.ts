import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { UsuarioInput } from '../usuario';
import { UsuariosApi } from '../usuarios-api';

@Component({
  selector: 'app-usuario-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './usuario-form.html',
  styleUrl: './usuario-form.scss',
})
export class UsuarioForm implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly api = inject(UsuariosApi);
  private readonly router = inject(Router);

  readonly id = input<string>();
  protected readonly esEdicion = computed(() => this.id() !== undefined);

  protected readonly cargando = signal(false);
  protected readonly guardando = signal(false);

  protected readonly form = this.fb.group({
    nombre: ['', [Validators.required, Validators.maxLength(100)]],
    apellido: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email]],
    edad: [0, [Validators.required, Validators.min(0)]],
    rol_id: [1, [Validators.required, Validators.min(1)]],
    password: ['', [Validators.minLength(6), Validators.maxLength(72)]],
  });

  ngOnInit(): void {
    const id = this.id();
    if (!id) {
      this.form.controls.password.addValidators(Validators.required);
      this.form.controls.password.updateValueAndValidity();
      return;
    }

    this.cargando.set(true);

    this.api.obtener(Number(id)).subscribe({
      next: (usuario) => {
        this.form.patchValue({
          nombre: usuario.nombre,
          apellido: usuario.apellido,
          email: usuario.email,
          edad: usuario.edad,
          rol_id: usuario.rol_id,
        });
        this.cargando.set(false);
      },
      error: () => {
        alert('No se encontró el usuario.');
        this.router.navigate(['/usuarios']);
      },
    });
  }

  protected guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const valores = this.form.getRawValue();
    const datos: UsuarioInput = {
      nombre: valores.nombre.trim(),
      apellido: valores.apellido.trim(),
      email: valores.email.trim(),
      edad: valores.edad,
      rol_id: valores.rol_id,
      password: valores.password || undefined,
    };

    const id = this.id();
    const peticion = id
      ? this.api.actualizar(Number(id), datos)
      : this.api.crear(datos);

    this.guardando.set(true);

    peticion.subscribe({
      next: () => {
        this.router.navigate(['/usuarios']);
      },
      error: () => {
        this.guardando.set(false);
        alert('No se pudo guardar el usuario. Revisa los datos e intenta de nuevo.');
      },
    });
  }
}