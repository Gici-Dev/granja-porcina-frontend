import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { Lote, LoteInput } from '../../../shared/models/lote.model';
import { EstadoLote } from '../../../shared/models/estado-lote.enum';
import { TipoLote } from '../../../shared/models/tipo-lote.enum';

export interface LoteListFilters {
  search?: string;
  ordering?: string;
  tipo?: TipoLote;
  estado?: EstadoLote;
}

@Injectable({ providedIn: 'root' })
export class LoteService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/lotes/`;

  list(filters?: LoteListFilters): Observable<Lote[]> {
    let params = new HttpParams();
    if (filters?.search) params = params.set('search', filters.search);
    if (filters?.ordering) params = params.set('ordering', filters.ordering);
    if (filters?.tipo) params = params.set('tipo', filters.tipo);
    if (filters?.estado) params = params.set('estado', filters.estado);
    return this.http.get<Lote[]>(this.url, { params });
  }

  getById(id: number): Observable<Lote> {
    return this.http.get<Lote>(`${this.url}${id}/`);
  }

  create(data: LoteInput): Observable<Lote> {
    return this.http.post<Lote>(this.url, data);
  }

  update(id: number, data: LoteInput): Observable<Lote> {
    return this.http.put<Lote>(`${this.url}${id}/`, data);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}${id}/`);
  }
}
