import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { BajaAnimal, BajaAnimalInput } from '../../../shared/models/sanidad.models';

@Injectable({ providedIn: 'root' })
export class BajaAnimalService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/bajas/`;

  list(filters?: { lote?: number; cerda?: number }): Observable<BajaAnimal[]> {
    let params = new HttpParams().set('ordering', '-fecha');
    if (filters?.lote) params = params.set('lote', String(filters.lote));
    if (filters?.cerda) params = params.set('cerda', String(filters.cerda));
    return this.http.get<BajaAnimal[]>(this.url, { params });
  }

  create(data: BajaAnimalInput): Observable<BajaAnimal> {
    return this.http.post<BajaAnimal>(this.url, data);
  }
}
