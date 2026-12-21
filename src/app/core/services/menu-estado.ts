import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class MenuEstado {
  readonly abiertoMovil = signal(false);
  readonly colapsado = signal(false);

  toggle(): void {
    if (typeof window !== 'undefined' && window.innerWidth >= 1280) {
      this.colapsado.update((colapsado) => !colapsado);
      this.abiertoMovil.set(false);
      return;
    }

    this.abiertoMovil.update((abierto) => !abierto);
  }

  cerrarMovil(): void {
    this.abiertoMovil.set(false);
  }
}
