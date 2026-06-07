export interface AperturaEngordeInput {
  codigo: string;
  corral_destino: number;
  fecha_ingreso: string;
  n_animales: number;
  peso_promedio_entrada_kg: string;
  observaciones?: string | null;
}

export interface CerrarDesarrolloInput {
  peso_salida_kg: string;
  fecha_salida: string;
  consumo_acumulado_kg?: string;
}

export interface ProyeccionSalida {
  peso_objetivo_kg: string;
  peso_actual_kg: string;
  gmd_g: string | null;
  dias_estimados: number | null;
  fecha_estimada: string | null;
  advertencia: string | null;
}

export interface MonitorConsumo {
  total_consumido_kg: string;
  consumo_por_animal_kg: string;
  dias_acumulados: number;
  curva_real: Array<{ fecha: string; kg: string; acumulado: string }>;
  alertas: string[];
}

export interface ICCritico {
  ic_acumulado: string | null;
  ic_clasificacion: 'OPTIMO' | 'ELEVADO' | 'CRITICO' | null;
  ganancia_peso_kg: string | null;
  consumo_kg: string | null;
}

export interface ReporteConversionInicial {
  lote_codigo: string;
  fecha_ingreso: string;
  fecha_cierre: string | null;
  peso_entrada_kg: string;
  peso_salida_kg: string | null;
  ganancia_total_kg: string | null;
  gmd_g: string | null;
  consumo_total_kg: string;
  ic_acumulado: string | null;
  duracion_dias: number;
}

export interface CurvaConsumo {
  puntos_reales: Array<{ fecha: string; kg_dia: string }>;
  puntos_teoricos: Array<{ fecha: string; kg_dia: string }>;
  desviacion_pct: string | null;
}

export interface CostoPorKg {
  costo_total_alimentacion_crc: string;
  costo_total_sanidad_crc: string;
  costo_total_crc: string;
  ganancia_peso_kg: string;
  costo_por_kg_producido_crc: string;
}
