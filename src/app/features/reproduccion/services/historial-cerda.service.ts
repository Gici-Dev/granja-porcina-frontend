import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { HistorialReproductivo, ProlificidadCerda } from '../../../shared/models/historial-reproductivo.model';

@Injectable({ providedIn: 'root' })
export class HistorialCerdaService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/cerdas`;

  historial(id: number): Observable<HistorialReproductivo> {
    return this.http.get<HistorialReproductivo>(`${this.base}/${id}/historial/`);
  }

  prolificidad(id: number): Observable<ProlificidadCerda> {
    return this.http.get<ProlificidadCerda>(`${this.base}/${id}/prolificidad/`);
  }
}
