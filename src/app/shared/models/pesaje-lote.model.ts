import { TipoPesajeLote } from './tipo-pesaje-lote.enum';

export interface PesajeLote {
  id_pesaje: number;
  lote: number;
  fecha: string;
  tipo: TipoPesajeLote;
  n_animales_pesados: number;
  peso_total_kg: string;
  peso_promedio_kg: string | null;
  desviacion_estandar: string | null;
  coef_variacion: string | null;
  gmd_calculada_g: string | null;
  observaciones: string | null;
  fecha_registro: string;
}

export interface PesajeLoteInput {
  lote: number;
  fecha: string;
  tipo: TipoPesajeLote;
  n_animales_pesados: number;
  peso_total_kg: string;
  pesos_individuales?: string[];
  observaciones?: string | null;
}
