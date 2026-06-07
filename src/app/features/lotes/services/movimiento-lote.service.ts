import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { MovimientoLote, MovimientoLoteInput } from '../../../shared/models/movimiento-lote.model';

@Injectable({ providedIn: 'root' })
export class MovimientoLoteService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/movimientos-lote/`;

  list(loteId?: number): Observable<MovimientoLote[]> {
    let params = new HttpParams().set('ordering', '-fecha');
    if (loteId) params = params.set('lote', String(loteId));
    return this.http.get<MovimientoLote[]>(this.url, { params });
  }

  create(data: MovimientoLoteInput): Observable<MovimientoLote> {
    return this.http.post<MovimientoLote>(this.url, data);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}${id}/`);
  }
}
