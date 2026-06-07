import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { Parto, PartoInput } from '../../../shared/models/parto.model';

@Injectable({ providedIn: 'root' })
export class PartoService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/partos/`;

  list(filters?: { cerda?: number }): Observable<Parto[]> {
    let params = new HttpParams().set('ordering', '-fecha_inicio');
    if (filters?.cerda) params = params.set('cerda', String(filters.cerda));
    return this.http.get<Parto[]>(this.url, { params });
  }

  create(data: PartoInput): Observable<Parto> {
    return this.http.post<Parto>(this.url, data);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}${id}/`);
  }
}
