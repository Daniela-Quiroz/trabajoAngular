import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class TemaEstado {
  readonly modoOscuro = signal(false);

  alternar(): void {
    const modoOscuro = !this.modoOscuro();
    this.modoOscuro.set(modoOscuro);

    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('tema-oscuro', modoOscuro);
    }
  }
}
