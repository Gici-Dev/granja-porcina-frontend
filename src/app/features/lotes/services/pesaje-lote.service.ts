import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { PesajeLote, PesajeLoteInput } from '../../../shared/models/pesaje-lote.model';
import { TipoPesajeLote } from '../../../shared/models/tipo-pesaje-lote.enum';

@Injectable({ providedIn: 'root' })
export class PesajeLoteService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/pesajes-lote/`;

  list(filters?: { lote?: number; tipo?: TipoPesajeLote }): Observable<PesajeLote[]> {
    let params = new HttpParams().set('ordering', '-fecha');
    if (filters?.lote) params = params.set('lote', String(filters.lote));
    if (filters?.tipo) params = params.set('tipo', filters.tipo);
    return this.http.get<PesajeLote[]>(this.url, { params });
  }

  create(data: PesajeLoteInput): Observable<PesajeLote> {
    return this.http.post<PesajeLote>(this.url, data);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}${id}/`);
  }
}
