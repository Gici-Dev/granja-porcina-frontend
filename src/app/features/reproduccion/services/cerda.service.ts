import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { BajaCerdaInput, Cerda, CerdaInput } from '../../../shared/models/cerda.model';
import { EstadoReproductivo } from '../../../shared/models/estado-reproductivo.enum';

export interface CerdaListFilters {
  search?: string;
  ordering?: string;
  activa?: boolean;
  estado_reproductivo?: EstadoReproductivo;
  raza?: number;
}

@Injectable({ providedIn: 'root' })
export class CerdaService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/cerdas/`;

  list(filters?: CerdaListFilters): Observable<Cerda[]> {
    let params = new HttpParams();
    if (filters?.search) params = params.set('search', filters.search);
    if (filters?.ordering) params = params.set('ordering', filters.ordering);
    if (filters?.activa !== undefined) params = params.set('activa', String(filters.activa));
    if (filters?.estado_reproductivo) params = params.set('estado_reproductivo', filters.estado_reproductivo);
    if (filters?.raza) params = params.set('raza', String(filters.raza));
    return this.http.get<Cerda[]>(this.url, { params });
  }

  getById(id: number): Observable<Cerda> {
    return this.http.get<Cerda>(`${this.url}${id}/`);
  }

  create(data: CerdaInput): Observable<Cerda> {
    return this.http.post<Cerda>(this.url, data);
  }

  update(id: number, data: CerdaInput): Observable<Cerda> {
    return this.http.put<Cerda>(`${this.url}${id}/`, data);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}${id}/`);
  }

  baja(id: number, data: BajaCerdaInput): Observable<Cerda> {
    return this.http.post<Cerda>(`${this.url}${id}/baja/`, data);
  }
}
