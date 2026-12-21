import { Component } from '@angular/core';

@Component({
  selector: 'app-sin-acceso',
  template: `
    <section
      class="mx-auto mt-8 max-w-2xl rounded-2xl border border-purple-100 bg-white p-8 text-center shadow-xl"
      role="alert"
      aria-labelledby="sin-acceso-titulo"
    >
      <div
        class="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-purple-700 to-pink-500 text-2xl text-white"
        aria-hidden="true"
      >
        <i class="fa-solid fa-lock"></i>
      </div>
      <h1 id="sin-acceso-titulo" class="text-2xl font-bold text-slate-800">
        No tiene acceso a esta pantalla
      </h1>
      <p class="mt-3 text-slate-600">
        Su rol no cuenta con autorización para ingresar a esta página.
      </p>
    </section>
  `,
})
export class SinAcceso {}