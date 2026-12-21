import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { UsuariosApi } from './usuarios-api';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Usuario, UsuarioInput } from './usuario';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-usuarios',
  imports: [CurrencyPipe, ReactiveFormsModule, RouterLink],
  templateUrl: './usuarios.html',
  styleUrl: './usuarios.scss',
})
export class Usuarios {
  private readonly api = inject(UsuariosApi);
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly usuarios = rxResource({
    stream: () => this.api.listar(),
    defaultValue: [],
  });

  protected readonly paginaActual = signal(1);
  protected readonly totalPaginas = computed(() =>
    Math.max(1, Math.ceil(this.usuarios.value().length / 10)),
  );
  protected readonly paginaActualVisible = computed(() =>
    Math.min(this.paginaActual(), this.totalPaginas()),
  );
  protected readonly paginas = computed(() =>
    Array.from({ length: this.totalPaginas() }, (_, index) => index + 1),
  );
  protected readonly usuariosPaginados = computed(() => {
    const inicio = (this.paginaActualVisible() - 1) * 10;
    return this.usuarios.value().slice(inicio, inicio + 10);
  });
  protected readonly primerResultado = computed(() =>
    this.usuarios.value().length === 0 ? 0 : (this.paginaActualVisible() - 1) * 10 + 1,
  );
  protected readonly ultimoResultado = computed(() =>
    Math.min(this.paginaActualVisible() * 10, this.usuarios.value().length),
  );

  protected readonly eliminandoId = signal<number | null>(null);

  protected cambiarPagina(pagina: number): void {
    if (Number.isInteger(pagina) && pagina >= 1 && pagina <= this.totalPaginas()) {
      this.paginaActual.set(pagina);
    }
  }

  protected eliminar(usuario: Usuario): void {
    if (!confirm('Elminar "${usuario.nombre}" Esta accion no se puede deshacer')) {
      return;
    }

    this.eliminandoId.set(usuario.id);
    this.api.eliminar(usuario.id).subscribe({
      next: () => {
        this.eliminandoId.set(null);
        this.usuarios.reload();
      },
      error: () => {
        this.eliminandoId.set(null);
        alert('No se pudo eliminar');
      },
    });
  }
}
