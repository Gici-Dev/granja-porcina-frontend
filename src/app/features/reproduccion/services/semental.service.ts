import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { Semental, SementalInput } from '../../../shared/models/semental.model';

@Injectable({ providedIn: 'root' })
export class SementalService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/sementales/`;

  list(search?: string, ordering?: string): Observable<Semental[]> {
    let params = new HttpParams();
    if (search) params = params.set('search', search);
    if (ordering) params = params.set('ordering', ordering);
    return this.http.get<Semental[]>(this.url, { params });
  }

  create(data: SementalInput): Observable<Semental> {
    return this.http.post<Semental>(this.url, data);
  }

  update(id: number, data: SementalInput): Observable<Semental> {
    return this.http.put<Semental>(`${this.url}${id}/`, data);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}${id}/`);
  }
}
