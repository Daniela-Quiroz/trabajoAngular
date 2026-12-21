import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, computed, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth-service';
import { mediaUrl } from '../../../core/utils/media-url';
import { ProductoInput } from '../producto';
import { ProductosApi } from '../productos-api';

@Component({
  selector: 'app-producto-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './producto-form.html',
  styleUrl: './producto-form.scss',
})
export class ProductoForm implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly api = inject(ProductosApi);
  private readonly router = inject(Router);
  protected readonly auth = inject(AuthService);

  readonly id = input<string>();
  protected readonly esEdicion = computed(() => this.id() !== undefined);

  protected readonly cargando = signal(false);
  protected readonly guardando = signal(false);
  protected readonly subiendoImagen = signal(false);
  protected readonly errorImagen = signal<string | null>(null);

  protected readonly form = this.fb.group({
    nombre: ['', [Validators.required, Validators.maxLength(120)]],
    precio: [0, [Validators.required, Validators.min(0)]],
    stock: [0, [Validators.required, Validators.min(0)]],
    descripcion: ['', [Validators.maxLength(300)]],
    categoria: ['', [Validators.required, Validators.maxLength(100)]],
    imagen_url: this.fb.control<string | null>(null),
  });

  ngOnInit(): void {
    const id = this.id();
    if (!id) {
      return;
    }

    this.cargando.set(true);

    this.api.obtener(Number(id)).subscribe({
      next: (producto) => {
        this.form.patchValue({
          nombre: producto.nombre,
          precio: Number(producto.precio),
          stock: producto.stock,
          descripcion: producto.descripcion ?? '',
          categoria: producto.categoria,
          imagen_url: producto.imagen_url,
        });
        this.cargando.set(false);
      },
      error: () => {
        alert('No se encontró el producto.');
        this.router.navigate(['/productos']);
      },
    });
  }

  protected seleccionarImagen(event: Event): void {
    const input = event.target as HTMLInputElement;
    const imagen = input.files?.[0];
    this.errorImagen.set(null);
    if (!imagen) return;

    const tiposPermitidos = ['image/jpeg', 'image/png', 'image/webp'];
    if (!tiposPermitidos.includes(imagen.type)) {
      this.errorImagen.set('Elige una imagen JPG, PNG o WebP.');
      input.value = '';
      return;
    }
    if (imagen.size > 5 * 1024 * 1024) {
      this.errorImagen.set('La imagen no puede superar los 5 MB.');
      input.value = '';
      return;
    }

    this.subiendoImagen.set(true);
    this.api.subirImagen(imagen).subscribe({
      next: (respuesta) => {
        this.form.controls.imagen_url.setValue(respuesta.imagen_url);
        this.subiendoImagen.set(false);
      },
      error: (error: HttpErrorResponse) => {
        this.subiendoImagen.set(false);
        this.errorImagen.set(
          typeof error.error?.detail === 'string'
            ? error.error.detail
            : 'No se pudo subir la imagen. Intenta de nuevo.',
        );
      },
    });
  }

  protected resolverImagen(path: string | null): string | null {
    return mediaUrl(path);
  }

  protected guardar(): void {
    if (this.subiendoImagen()) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const valores = this.form.getRawValue();
    const datos: ProductoInput = {
      nombre: valores.nombre.trim(),
      precio: valores.precio,
      stock: valores.stock,
      descripcion: valores.descripcion.trim() || null,
      categoria: valores.categoria.trim(),
      imagen_url: valores.imagen_url,
    };

    const id = this.id();
    const peticion = id
      ? this.api.actualizar(Number(id), datos)
      : this.api.crear(datos);

    this.guardando.set(true);

    peticion.subscribe({
      next: () => {
        this.router.navigate(['/productos']);
      },
      error: () => {
        this.guardando.set(false);
        alert('No se pudo guardar el producto. Revisa los datos e intenta de nuevo.');
      },
    });
  }
}