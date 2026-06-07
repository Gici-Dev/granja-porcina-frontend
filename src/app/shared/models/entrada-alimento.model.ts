export interface EntradaAlimento {
  id_entrada: number;
  tipo_alimento: number;
  tipo_alimento_codigo?: string;
  tipo_alimento_nombre?: string;
  proveedor: string;
  numero_factura: string | null;
  fecha: string;
  cantidad_kg: string;
  costo_unitario_kg: string;
  costo_total_crc: string;
  lote_proveedor: string | null;
  fecha_vencimiento: string | null;
  observaciones: string | null;
  fecha_registro: string;
}

export interface EntradaAlimentoInput {
  tipo_alimento: number;
  proveedor: string;
  numero_factura: string | null;
  fecha: string;
  cantidad_kg: string;
  costo_unitario_kg: string;
  costo_total_crc: string;
  lote_proveedor: string | null;
  fecha_vencimiento: string | null;
  observaciones: string | null;
}
