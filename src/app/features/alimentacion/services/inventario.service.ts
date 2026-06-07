import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { InventarioAlimento } from '../../../shared/models/inventario-alimento.model';

@Injectable({ providedIn: 'root' })
export class InventarioService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}`;

  list(): Observable<InventarioAlimento[]> {
    return this.http.get<InventarioAlimento[]>(`${this.baseUrl}/inventario-alimento/`);
  }

  stockBajo(): Observable<InventarioAlimento[]> {
    return this.http.get<InventarioAlimento[]>(`${this.baseUrl}/alimentacion/stock-bajo/`);
  }
}
