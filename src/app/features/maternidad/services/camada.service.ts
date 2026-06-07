import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { BajaLechonInput, Camada, CamadaUpdate } from '../../../shared/models/camada.model';
import { EstadoCamada } from '../../../shared/models/estado-camada.enum';

@Injectable({ providedIn: 'root' })
export class CamadaService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/camadas/`;

  list(filters?: { cerda?: number; estado?: EstadoCamada }): Observable<Camada[]> {
    let params = new HttpParams();
    if (filters?.cerda) params = params.set('cerda', String(filters.cerda));
    if (filters?.estado) params = params.set('estado', filters.estado);
    return this.http.get<Camada[]>(this.url, { params });
  }

  getById(id: number): Observable<Camada> {
    return this.http.get<Camada>(`${this.url}${id}/`);
  }

  update(id: number, data: CamadaUpdate): Observable<Camada> {
    return this.http.patch<Camada>(`${this.url}${id}/`, data);
  }

  bajaLechones(camadaId: number, data: BajaLechonInput): Observable<unknown> {
    return this.http.post(`${this.url}${camadaId}/baja-lechones/`, data);
  }
}
