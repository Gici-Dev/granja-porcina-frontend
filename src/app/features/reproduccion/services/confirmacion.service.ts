import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { Confirmacion, ConfirmacionInput } from '../../../shared/models/confirmacion.model';

@Injectable({ providedIn: 'root' })
export class ConfirmacionService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/confirmaciones/`;

  list(cicloId?: number): Observable<Confirmacion[]> {
    let params = new HttpParams();
    if (cicloId) params = params.set('ciclo', String(cicloId));
    return this.http.get<Confirmacion[]>(this.url, { params });
  }

  create(data: ConfirmacionInput): Observable<Confirmacion> {
    return this.http.post<Confirmacion>(this.url, data);
  }

  update(id: number, data: ConfirmacionInput): Observable<Confirmacion> {
    return this.http.put<Confirmacion>(`${this.url}${id}/`, data);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}${id}/`);
  }
}
