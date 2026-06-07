import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import {
  CondicionCorporal,
  CondicionCorporalInput,
  SimuladorRacionInput,
  SimuladorRacionResult,
} from '../../../shared/models/condicion-corporal.model';

@Injectable({ providedIn: 'root' })
export class CondicionCorporalService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/condicion-corporal/`;

  list(cerdaId?: number): Observable<CondicionCorporal[]> {
    let params = new HttpParams();
    if (cerdaId) params = params.set('cerda', String(cerdaId));
    return this.http.get<CondicionCorporal[]>(this.url, { params });
  }

  create(data: CondicionCorporalInput): Observable<CondicionCorporal> {
    return this.http.post<CondicionCorporal>(this.url, data);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}${id}/`);
  }

  simular(data: SimuladorRacionInput): Observable<SimuladorRacionResult> {
    return this.http.post<SimuladorRacionResult>(`${this.url}simular/`, data);
  }
}
