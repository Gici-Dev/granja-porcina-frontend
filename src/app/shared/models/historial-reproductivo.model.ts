import { Cerda } from './cerda.model';

export interface HistorialReproductivo {
  cerda: Cerda;
  resumen: {
    total_ciclos: number;
    total_confirmaciones: number;
    total_partos: number;
    total_evaluaciones_cc: number;
  };
  eventos: Array<{
    tipo: 'SERVICIO' | 'CONFIRMACION' | 'CONDICION_CORPORAL' | 'PARTO' | 'BAJA';
    fecha: string;
    [key: string]: unknown;
  }>;
}

export interface ProlificidadCerda {
  cerda: Cerda;
  partos: Array<{
    fecha: string;
    LNV: number;
    NM: number;
    momias: number;
  }>;
  prolificidad_promedio: string | null;
  tendencia: 'MEJORA' | 'DECLIVE' | 'ESTABILIDAD' | null;
  total_partos: number;
}
