import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { Lechon, LechonInput } from '../../../shared/models/lechon.model';

@Injectable({ providedIn: 'root' })
export class LechonService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/lechones/`;

  list(camadaId?: number): Observable<Lechon[]> {
    let params = new HttpParams();
    if (camadaId) params = params.set('camada', String(camadaId));
    return this.http.get<Lechon[]>(this.url, { params });
  }

  create(data: LechonInput): Observable<Lechon> {
    return this.http.post<Lechon>(this.url, data);
  }

  update(id: number, data: Partial<LechonInput>): Observable<Lechon> {
    return this.http.patch<Lechon>(`${this.url}${id}/`, data);
  }
}
