import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { Farmaco, FarmacoInput } from '../../../shared/models/farmaco.model';

export interface EntradaFarmacoInput {
  farmaco: number;
  cantidad: string;
  costo_unitario: string;
  lote_proveedor?: string | null;
  fecha_vencimiento?: string | null;
}

export interface StockBajoFarmacoItem {
  id_farmaco: number;
  codigo: string;
  nombre_comercial: string;
  categoria: string;
  unidad: string;
  stock_actual: string;
  stock_minimo: string;
  deficit: string;
}

@Injectable({ providedIn: 'root' })
export class FarmacoService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/farmacos/`;
  private readonly entradaUrl = `${environment.apiUrl}/farmacos/entrada/`;
  private readonly stockBajoUrl = `${environment.apiUrl}/farmacos/stock-bajo/`;

  list(search?: string, ordering?: string): Observable<Farmaco[]> {
    let params = new HttpParams();
    if (search) params = params.set('search', search);
    if (ordering) params = params.set('ordering', ordering);
    return this.http.get<Farmaco[]>(this.url, { params });
  }

  create(data: FarmacoInput): Observable<Farmaco> {
    return this.http.post<Farmaco>(this.url, data);
  }

  update(id: number, data: FarmacoInput): Observable<Farmaco> {
    return this.http.put<Farmaco>(`${this.url}${id}/`, data);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}${id}/`);
  }

  registrarEntrada(data: EntradaFarmacoInput): Observable<unknown> {
    return this.http.post(this.entradaUrl, data);
  }

  stockBajo(): Observable<{ count: number; items: StockBajoFarmacoItem[] }> {
    return this.http.get<{ count: number; items: StockBajoFarmacoItem[] }>(this.stockBajoUrl);
  }
}
