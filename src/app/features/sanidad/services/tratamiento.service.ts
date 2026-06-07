import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { Tratamiento, TratamientoInput } from '../../../shared/models/sanidad.models';

@Injectable({ providedIn: 'root' })
export class TratamientoService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/tratamientos/`;

  list(filters?: { lote?: number; cerda?: number }): Observable<Tratamiento[]> {
    let params = new HttpParams().set('ordering', '-fecha');
    if (filters?.lote) params = params.set('lote', String(filters.lote));
    if (filters?.cerda) params = params.set('cerda', String(filters.cerda));
    return this.http.get<Tratamiento[]>(this.url, { params });
  }

  create(data: TratamientoInput): Observable<Tratamiento> {
    return this.http.post<Tratamiento>(this.url, data);
  }
}
