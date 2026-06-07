import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { EntradaAlimento, EntradaAlimentoInput } from '../../../shared/models/entrada-alimento.model';

@Injectable({ providedIn: 'root' })
export class EntradaAlimentoService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/entradas-alimento/`;

  list(filters?: { tipo?: number; desde?: string; hasta?: string }): Observable<EntradaAlimento[]> {
    let params = new HttpParams();
    if (filters?.tipo) params = params.set('tipo_alimento', filters.tipo);
    if (filters?.desde) params = params.set('fecha_desde', filters.desde);
    if (filters?.hasta) params = params.set('fecha_hasta', filters.hasta);
    return this.http.get<EntradaAlimento[]>(this.url, { params });
  }

  create(data: EntradaAlimentoInput): Observable<EntradaAlimento> {
    return this.http.post<EntradaAlimento>(this.url, data);
  }
}
