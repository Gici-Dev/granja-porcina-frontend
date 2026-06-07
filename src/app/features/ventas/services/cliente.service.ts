import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { Cliente, ClienteInput } from '../../../shared/models/cliente.model';

@Injectable({ providedIn: 'root' })
export class ClienteService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/clientes/`;

  list(search?: string, ordering?: string): Observable<Cliente[]> {
    let params = new HttpParams();
    if (search) params = params.set('search', search);
    if (ordering) params = params.set('ordering', ordering);
    return this.http.get<Cliente[]>(this.url, { params });
  }

  getById(id: number): Observable<Cliente> {
    return this.http.get<Cliente>(`${this.url}${id}/`);
  }

  create(data: ClienteInput): Observable<Cliente> {
    return this.http.post<Cliente>(this.url, data);
  }

  update(id: number, data: ClienteInput): Observable<Cliente> {
    return this.http.put<Cliente>(`${this.url}${id}/`, data);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}${id}/`);
  }
}
