import { Cerda } from './cerda.model';

export interface CondicionCorporal {
  id_cc: number;
  cerda: number;
  cerda_detalle?: Cerda;
  ciclo: number | null;
  fecha: string;
  calificacion: number;
  dia_gestacion: number | null;
  racion_sugerida_kg: string | null;
  racion_aplicada_kg: string | null;
  justificacion: string | null;
  fecha_registro: string;
}

export interface CondicionCorporalInput {
  cerda: number;
  ciclo: number | null;
  fecha: string;
  calificacion: number;
  dia_gestacion: number | null;
  racion_aplicada_kg: string | null;
  justificacion: string | null;
}

export interface SimuladorRacionInput {
  calificacion: number;
  dia_gestacion: number | null;
}

export interface SimuladorRacionResult {
  racion_sugerida_kg: string;
}
