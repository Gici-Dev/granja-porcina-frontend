import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { DespachoAlimento, DespachoAlimentoInput } from '../../../shared/models/despacho-alimento.model';

@Injectable({ providedIn: 'root' })
export class DespachoAlimentoService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/despachos-alimento/`;

  list(filters?: { lote?: number; tipo?: number; desde?: string; hasta?: string }): Observable<DespachoAlimento[]> {
    let params = new HttpParams();
    if (filters?.lote) params = params.set('lote', String(filters.lote));
    if (filters?.tipo) params = params.set('tipo_alimento', String(filters.tipo));
    if (filters?.desde) params = params.set('fecha_desde', filters.desde);
    if (filters?.hasta) params = params.set('fecha_hasta', filters.hasta);
    return this.http.get<DespachoAlimento[]>(this.url, { params });
  }

  create(data: DespachoAlimentoInput): Observable<DespachoAlimento> {
    return this.http.post<DespachoAlimento>(this.url, data);
  }
}
