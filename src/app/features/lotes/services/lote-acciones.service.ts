import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import {
  AperturaEngordeInput, CerrarDesarrolloInput, CostoPorKg, CurvaConsumo,
  ICCritico, MonitorConsumo, ProyeccionSalida, ReporteConversionInicial,
} from '../../../shared/models/lote-acciones.model';
import { Lote } from '../../../shared/models/lote.model';

@Injectable({ providedIn: 'root' })
export class LoteAccionesService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/lotes`;

  aperturaEngorde(loteId: number, data: AperturaEngordeInput): Observable<Lote> {
    return this.http.post<Lote>(`${this.base}/${loteId}/apertura-engorde/`, data);
  }

  cerrarDesarrollo(loteId: number, data: CerrarDesarrolloInput): Observable<Lote> {
    return this.http.post<Lote>(`${this.base}/${loteId}/cerrar-desarrollo/`, data);
  }

  proyectarSalida(loteId: number, pesoObjetivoKg?: string): Observable<ProyeccionSalida> {
    let params = new HttpParams();
    if (pesoObjetivoKg) params = params.set('peso_objetivo_kg', pesoObjetivoKg);
    return this.http.post<ProyeccionSalida>(`${this.base}/${loteId}/proyectar-salida/`, {}, { params });
  }

  monitorConsumo(loteId: number): Observable<MonitorConsumo> {
    return this.http.get<MonitorConsumo>(`${this.base}/${loteId}/monitor-consumo/`);
  }

  icCritico(loteId: number): Observable<ICCritico> {
    return this.http.get<ICCritico>(`${this.base}/${loteId}/ic-critico/`);
  }

  reporteConversion(loteId: number): Observable<ReporteConversionInicial> {
    return this.http.get<ReporteConversionInicial>(`${this.base}/${loteId}/reporte-conversion-inicial/`);
  }

  curvaConsumo(loteId: number, ventanaDias: number = 7): Observable<CurvaConsumo> {
    const params = new HttpParams().set('ventana_dias', ventanaDias);
    return this.http.get<CurvaConsumo>(`${this.base}/${loteId}/curva-consumo/`, { params });
  }

  costoPorKg(loteId: number): Observable<CostoPorKg> {
    return this.http.get<CostoPorKg>(`${this.base}/${loteId}/costo-por-kg/`);
  }
}
