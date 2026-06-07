import { Turno } from './turno.enum';

export interface DespachoAlimento {
  id_despacho: number;
  lote: number;
  lote_codigo?: string;
  corral: number | null;
  tipo_alimento: number;
  tipo_alimento_codigo?: string;
  tipo_alimento_nombre?: string;
  cantidad_kg: string;
  costo_unitario_kg: string | null;
  costo_total_crc: string | null;
  fecha: string;
  hora: string;
  turno: Turno;
  observaciones: string | null;
}

export interface DespachoAlimentoInput {
  lote: number;
  corral: number | null;
  tipo_alimento: number;
  cantidad_kg: string;
  fecha: string;
  hora: string;
  turno: Turno;
  observaciones: string | null;
}
