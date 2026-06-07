import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { Raza, RazaInput } from '../../../shared/models/raza.model';

@Injectable({ providedIn: 'root' })
export class RazaService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/razas/`;

  list(search?: string, ordering?: string): Observable<Raza[]> {
    let params = new HttpParams();
    if (search) params = params.set('search', search);
    if (ordering) params = params.set('ordering', ordering);
    return this.http.get<Raza[]>(this.url, { params });
  }

  getById(id: number): Observable<Raza> {
    return this.http.get<Raza>(`${this.url}${id}/`);
  }

  create(data: RazaInput): Observable<Raza> {
    return this.http.post<Raza>(this.url, data);
  }

  update(id: number, data: RazaInput): Observable<Raza> {
    return this.http.put<Raza>(`${this.url}${id}/`, data);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}${id}/`);
  }
}
