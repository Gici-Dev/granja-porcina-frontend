import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { CausaBaja, CausaBajaInput } from '../../../shared/models/causa-baja.model';

@Injectable({ providedIn: 'root' })
export class CausaBajaService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/causas-baja/`;

  list(search?: string, ordering?: string): Observable<CausaBaja[]> {
    let params = new HttpParams();
    if (search) params = params.set('search', search);
    if (ordering) params = params.set('ordering', ordering);
    return this.http.get<CausaBaja[]>(this.url, { params });
  }

  getById(id: number): Observable<CausaBaja> {
    return this.http.get<CausaBaja>(`${this.url}${id}/`);
  }

  create(data: CausaBajaInput): Observable<CausaBaja> {
    return this.http.post<CausaBaja>(this.url, data);
  }

  update(id: number, data: CausaBajaInput): Observable<CausaBaja> {
    return this.http.put<CausaBaja>(`${this.url}${id}/`, data);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}${id}/`);
  }
}
