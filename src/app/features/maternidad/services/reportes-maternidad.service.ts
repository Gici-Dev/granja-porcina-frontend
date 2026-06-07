import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';

export interface DashboardMaternidad {
  camadas_lactancia: number;
  camadas_destetadas_mes: number;
  partos_mes: number;
  lechones_vivos: number;
  cerdas_top: number;
  cerdas_baja_productividad: number;
  alertas_distocia_mes: number;
  alertas_mma_mes: number;
}

export interface ReporteDestete {
  mes: number;
  anio: number;
  total_camadas_destetadas: number;
  total_lechones_destetados: number;
  eficiencia_pct: string | null;
  mortalidad_pct: string | null;
  peso_promedio_destete_kg: string | null;
  gmd_promedio_g: string | null;
}

export interface ReporteMaternidadPareto {
  mes: number;
  anio: number;
  total_partos: number;
  total_lechones_nacidos: number;
  total_bajas: number;
  causas_principales: Array<{
    causa: string;
    cantidad: number;
    porcentaje: string;
    acumulado_pct: string;
  }>;
}

@Injectable({ providedIn: 'root' })
export class ReportesMaternidadService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  dashboard(): Observable<DashboardMaternidad> {
    return this.http.get<DashboardMaternidad>(`${this.base}/maternidad/dashboard/`);
  }

  destete(mes: number, anio: number): Observable<ReporteDestete> {
    const params = new HttpParams().set('mes', mes).set('anio', anio);
    return this.http.get<ReporteDestete>(`${this.base}/reportes/destete/`, { params });
  }

  pareto(mes: number, anio: number): Observable<ReporteMaternidadPareto> {
    const params = new HttpParams().set('mes', mes).set('anio', anio);
    return this.http.get<ReporteMaternidadPareto>(`${this.base}/reportes/maternidad-pareto/`, { params });
  }
}
