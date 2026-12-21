import { CurrencyPipe } from '@angular/common';
import { Component, computed, ElementRef, inject, signal, ViewChild } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Producto } from '../productos/producto';
import { TiendaApi } from './tienda-api';
import { RouterLink } from '@angular/router';
import { CarritoService } from '../../core/services/carrito.service';
import { mediaUrl } from '../../core/utils/media-url';

@Component({
  selector: 'app-tienda',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './tienda.html',
  styleUrl: './tienda.scss',
})
export class Tienda {
  private readonly api = inject(TiendaApi);
  protected readonly carrito = inject(CarritoService);


  protected readonly productos = rxResource({
    stream: () => this.api.listar(),
    defaultValue: [],
  });

  protected readonly busqueda = signal('');
  protected readonly categoria = signal<string | null>(null);
  protected readonly aviso = signal<string | null>(null);
  protected readonly indiceCarrusel = signal(0);

  @ViewChild('productCarousel') private productCarousel?: ElementRef<HTMLElement>;

  protected readonly categorias = computed(() =>
    [...new Set(this.productos.value().map((p) => p.categoria))].sort((a, b) =>
      a.localeCompare(b, 'es'),
    ),
  );

  protected readonly filtrados = computed(() => {
    const texto = this.busqueda().trim().toLowerCase();
    const categoria = this.categoria();

    return this.productos.value().filter((p) => {
      const coincideCategoria = !categoria || p.categoria === categoria;
      const coincideTexto =
        !texto ||
        p.nombre.toLowerCase().includes(texto) ||
        (p.descripcion ?? '').toLowerCase().includes(texto);
      return coincideCategoria && coincideTexto;
    });
  });

  protected readonly disponibles = computed(
    () => this.filtrados().filter((p) => p.stock > 0).length,
  );

  protected resolverImagen(path: string | null): string | null {
    return mediaUrl(path);
  }

  protected actualizarBusqueda(event: Event): void {
    this.busqueda.set((event.target as HTMLInputElement).value);
    this.reiniciarCarrusel();
  }

  protected mostrarTodas(): void {
    this.categoria.set(null);
    this.reiniciarCarrusel();
  }

  protected alternarCategoria(categoria: string): void {
    this.categoria.set(this.categoria() === categoria ? null : categoria);
    this.reiniciarCarrusel();
  }

  protected limpiarFiltros(): void {
    this.busqueda.set('');
    this.categoria.set(null);
    this.reiniciarCarrusel();
  }

  private reiniciarCarrusel(): void {
    this.indiceCarrusel.set(0);
    this.productCarousel?.nativeElement.scrollTo({ left: 0 });
  }

  protected desplazarCarrusel(direccion: -1 | 1): void {
    const carrusel = this.productCarousel?.nativeElement;
    const primeraTarjeta = carrusel?.querySelector<HTMLElement>('.tienda-product-card');
    if (!carrusel || !primeraTarjeta) return;

    const espacio = Number.parseFloat(getComputedStyle(carrusel).columnGap) || 0;
    carrusel.scrollBy({
      left: direccion * (primeraTarjeta.getBoundingClientRect().width + espacio),
      behavior: 'smooth',
    });
  }

  protected irAProducto(indice: number): void {
    const carrusel = this.productCarousel?.nativeElement;
    const tarjeta = carrusel?.querySelectorAll<HTMLElement>('.tienda-product-card')[indice];
    if (!carrusel || !tarjeta) return;

    const izquierda = tarjeta.getBoundingClientRect().left - carrusel.getBoundingClientRect().left;
    carrusel.scrollTo({ left: carrusel.scrollLeft + izquierda, behavior: 'smooth' });
    this.indiceCarrusel.set(indice);
  }

  protected actualizarIndiceCarrusel(event: Event): void {
    const carrusel = event.currentTarget as HTMLElement;
    const primeraTarjeta = carrusel.querySelector<HTMLElement>('.tienda-product-card');
    if (!primeraTarjeta) {
      this.indiceCarrusel.set(0);
      return;
    }

    const espacio = Number.parseFloat(getComputedStyle(carrusel).columnGap) || 0;
    const paso = primeraTarjeta.getBoundingClientRect().width + espacio;
    this.indiceCarrusel.set(paso ? Math.round(carrusel.scrollLeft / paso) : 0);
  }

  protected claseCategoria(categoria: string): string {
    const nombre = categoria.trim().toLowerCase();
    let hash = 0;
    for (let i = 0; i < nombre.length; i++) {
      hash = ((hash << 5) - hash + nombre.charCodeAt(i)) | 0;
    }
    return `category-${Math.abs(hash) % 8}`;
  }

  protected agregar(producto: Producto): void {
    if (!this.carrito.agregar(producto)) {
      this.aviso.set(`Solo hay ${producto.stock} unidad(es) disponibles de "${producto.nombre}".`);
      return;
    }

    this.aviso.set(`"${producto.nombre}" se agregó al carrito.`);
    setTimeout(() => this.aviso.set(null), 2500);
  }
}