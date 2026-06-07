import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';

export interface StockBajoItem {
  tipo_alimento: string;
  nombre: string;
  fase_objetivo: string;
  stock_actual_kg: string;
  stock_minimo_kg: string;
  deficit_kg: string;
  fecha_ultimo_movimiento: string | null;
}

export interface GastosMensuales {
  anio: number;
  mes: number;
  desde: string;
  hasta: string;
  total_kg: string;
  total_crc: string;
  items: Array<{
    fase: string;
    kg_total: string;
    costo_total_crc: string;
    n_despachos: number;
    participacion_pct: string;
  }>;
}

export interface ProyeccionCompras {
  dias_proyeccion: number;
  items: Array<{
    fase: string;
    tipos_alimento: string[];
    kg_requeridos: string;
    stock_actual_kg: string;
    kg_por_comprar: string;
  }>;
}

@Injectable({ providedIn: 'root' })
export class ReportesAlimentacionService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/alimentacion`;

  stockBajo(): Observable<{ count: number; items: StockBajoItem[] }> {
    return this.http.get<{ count: number; items: StockBajoItem[] }>(`${this.base}/stock-bajo/`);
  }

  gastosMensuales(mes: number, anio: number): Observable<GastosMensuales> {
    const params = new HttpParams().set('mes', mes).set('anio', anio);
    return this.http.get<GastosMensuales>(`${this.base}/gastos-mensuales/`, { params });
  }

  proyeccionCompras(dias: number = 30): Observable<ProyeccionCompras> {
    const params = new HttpParams().set('dias', dias);
    return this.http.get<ProyeccionCompras>(`${this.base}/proyeccion-compras/`, { params });
  }
}
