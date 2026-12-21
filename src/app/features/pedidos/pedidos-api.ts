import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environments';
import { Pedido, PedidoInput } from './pedido';

@Injectable({ providedIn: 'root' })
export class PedidosApi {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/pedidos`;

  crear(datos: PedidoInput): Observable<Pedido> {
    return this.http.post<Pedido>(this.url, datos);
  }

  mios(): Observable<Pedido[]> {
    return this.http.get<Pedido[]>(`${this.url}/mios`);
  }

  todos(): Observable<Pedido[]> {
    return this.http.get<Pedido[]>(`${this.url}/todos`);
  }

  obtenerMio(id: number): Observable<Pedido> {
    return this.http.get<Pedido>(`${this.url}/mios/${id}`);
  }
}