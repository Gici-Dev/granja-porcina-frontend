import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import {
  CandadoLote, EventoCalendario, IncidenciaEnfermedades,
  PlantillaCalendario, PlantillaCalendarioInput,
} from '../../../shared/models/sanidad.models';
import { EstadoEventoCalendario } from '../../../shared/models/sanidad-enums';

@Injectable({ providedIn: 'root' })
export class CalendarioSanitarioService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  listPlantillas(): Observable<PlantillaCalendario[]> {
    return this.http.get<PlantillaCalendario[]>(`${this.base}/plantillas-calendario/`);
  }

  createPlantilla(data: PlantillaCalendarioInput): Observable<PlantillaCalendario> {
    return this.http.post<PlantillaCalendario>(`${this.base}/plantillas-calendario/`, data);
  }

  updatePlantilla(id: number, data: PlantillaCalendarioInput): Observable<PlantillaCalendario> {
    return this.http.put<PlantillaCalendario>(`${this.base}/plantillas-calendario/${id}/`, data);
  }

  deletePlantilla(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/plantillas-calendario/${id}/`);
  }

  listEventos(filters?: { lote?: number; estado?: EstadoEventoCalendario }): Observable<EventoCalendario[]> {
    let params = new HttpParams().set('ordering', 'fecha_programada');
    if (filters?.lote) params = params.set('lote', String(filters.lote));
    if (filters?.estado) params = params.set('estado', filters.estado);
    return this.http.get<EventoCalendario[]>(`${this.base}/eventos-calendario/`, { params });
  }

  candadoLote(loteId: number): Observable<CandadoLote> {
    return this.http.get<CandadoLote>(`${this.base}/lotes/${loteId}/candado/`);
  }

  refrescarCandados(): Observable<unknown> {
    return this.http.post(`${this.base}/sanidad/candados/refrescar/`, {});
  }

  incidenciaEnfermedades(desde: string, hasta: string): Observable<IncidenciaEnfermedades> {
    const params = new HttpParams().set('desde', desde).set('hasta', hasta);
    return this.http.get<IncidenciaEnfermedades>(`${this.base}/sanidad/incidencia-enfermedades/`, { params });
  }
}
