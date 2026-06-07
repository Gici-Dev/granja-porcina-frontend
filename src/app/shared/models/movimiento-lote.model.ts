export interface MovimientoLote {
  id_movimiento: number;
  lote: number;
  corral_origen: number | null;
  corral_destino: number;
  fecha: string;
  motivo: string | null;
  n_animales: number;
  observaciones: string | null;
  usuario: number | null;
  fecha_registro: string;
}

export interface MovimientoLoteInput {
  lote: number;
  corral_origen?: number | null;
  corral_destino: number;
  fecha: string;
  motivo?: string | null;
  n_animales: number;
  observaciones?: string | null;
}
