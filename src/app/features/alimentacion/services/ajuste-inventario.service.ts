import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { AjusteInventario, AjusteInventarioInput } from '../../../shared/models/ajuste-inventario.model';

@Injectable({ providedIn: 'root' })
export class AjusteInventarioService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/ajustes-inventario/`;

  list(filters?: { tipo?: number }): Observable<AjusteInventario[]> {
    let params = new HttpParams();
    if (filters?.tipo) params = params.set('tipo_alimento', filters.tipo);
    return this.http.get<AjusteInventario[]>(this.url, { params });
  }

  create(data: AjusteInventarioInput): Observable<AjusteInventario> {
    return this.http.post<AjusteInventario>(this.url, data);
  }
}
