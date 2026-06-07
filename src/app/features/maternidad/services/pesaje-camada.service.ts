import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { PesajeCamada, PesajeCamadaInput } from '../../../shared/models/pesaje-camada.model';

@Injectable({ providedIn: 'root' })
export class PesajeCamadaService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/pesajes-camada/`;

  list(camadaId?: number): Observable<PesajeCamada[]> {
    let params = new HttpParams().set('ordering', '-fecha');
    if (camadaId) params = params.set('camada', String(camadaId));
    return this.http.get<PesajeCamada[]>(this.url, { params });
  }

  create(data: PesajeCamadaInput): Observable<PesajeCamada> {
    return this.http.post<PesajeCamada>(this.url, data);
  }
}
