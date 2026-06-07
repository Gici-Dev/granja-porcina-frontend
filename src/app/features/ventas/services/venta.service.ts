import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { LiquidacionLote, Venta, VentaInput } from '../../../shared/models/venta.model';

@Injectable({ providedIn: 'root' })
export class VentaService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/ventas/`;
  private readonly lotesUrl = `${environment.apiUrl}/lotes`;

  list(filters?: { cliente?: number; estado?: string }): Observable<Venta[]> {
    let params = new HttpParams().set('ordering', '-fecha');
    if (filters?.cliente) params = params.set('cliente', String(filters.cliente));
    if (filters?.estado) params = params.set('estado', filters.estado);
    return this.http.get<Venta[]>(this.url, { params });
  }

  create(data: VentaInput): Observable<Venta> {
    return this.http.post<Venta>(this.url, data);
  }

  liquidacion(loteId: number): Observable<LiquidacionLote> {
    return this.http.get<LiquidacionLote>(`${this.lotesUrl}/${loteId}/liquidacion/`);
  }
}
