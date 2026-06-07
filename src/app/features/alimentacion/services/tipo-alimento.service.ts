import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { TipoAlimento, TipoAlimentoInput } from '../../../shared/models/tipo-alimento.model';

@Injectable({ providedIn: 'root' })
export class TipoAlimentoService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/tipos-alimento/`;

  list(search?: string, ordering?: string): Observable<TipoAlimento[]> {
    let params = new HttpParams();
    if (search) params = params.set('search', search);
    if (ordering) params = params.set('ordering', ordering);
    return this.http.get<TipoAlimento[]>(this.url, { params });
  }

  create(data: TipoAlimentoInput): Observable<TipoAlimento> {
    return this.http.post<TipoAlimento>(this.url, data);
  }

  update(id: number, data: TipoAlimentoInput): Observable<TipoAlimento> {
    return this.http.put<TipoAlimento>(`${this.url}${id}/`, data);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}${id}/`);
  }
}
