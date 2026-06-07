import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { Ciclo, CicloInput } from '../../../shared/models/ciclo.model';
import { EstadoCiclo } from '../../../shared/models/estado-ciclo.enum';

export interface CicloListFilters {
  search?: string;
  ordering?: string;
  cerda?: number;
  estado?: EstadoCiclo;
}

@Injectable({ providedIn: 'root' })
export class CicloService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/ciclos/`;

  list(filters?: CicloListFilters): Observable<Ciclo[]> {
    let params = new HttpParams();
    if (filters?.search) params = params.set('search', filters.search);
    if (filters?.ordering) params = params.set('ordering', filters.ordering);
    if (filters?.cerda) params = params.set('cerda', String(filters.cerda));
    if (filters?.estado) params = params.set('estado', filters.estado);
    return this.http.get<Ciclo[]>(this.url, { params });
  }

  create(data: CicloInput): Observable<Ciclo> {
    return this.http.post<Ciclo>(this.url, data);
  }

  update(id: number, data: CicloInput): Observable<Ciclo> {
    return this.http.put<Ciclo>(`${this.url}${id}/`, data);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}${id}/`);
  }
}
