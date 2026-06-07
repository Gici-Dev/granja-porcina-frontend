import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { ChecklistInput, ChecklistSanitario } from '../../../shared/models/sanidad.models';

@Injectable({ providedIn: 'root' })
export class ChecklistService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/checklists-sanitarios/`;

  list(filters?: { lote?: number; desde?: string }): Observable<ChecklistSanitario[]> {
    let params = new HttpParams().set('ordering', '-fecha');
    if (filters?.lote) params = params.set('lote', String(filters.lote));
    if (filters?.desde) params = params.set('fecha_desde', filters.desde);
    return this.http.get<ChecklistSanitario[]>(this.url, { params });
  }

  create(data: ChecklistInput): Observable<ChecklistSanitario> {
    return this.http.post<ChecklistSanitario>(this.url, data);
  }
}
