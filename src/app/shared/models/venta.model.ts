export enum EstadoVenta {
  Borrador = 'BORRADOR', Confirmada = 'CONFIRMADA',
  Facturada = 'FACTURADA', Pagada = 'PAGADA', Anulada = 'ANULADA',
}

export const ESTADO_VENTA_LABEL: Record<EstadoVenta, string> = {
  [EstadoVenta.Borrador]: 'Borrador',
  [EstadoVenta.Confirmada]: 'Confirmada',
  [EstadoVenta.Facturada]: 'Facturada',
  [EstadoVenta.Pagada]: 'Pagada',
  [EstadoVenta.Anulada]: 'Anulada',
};

export const ESTADO_VENTA_COLOR: Record<EstadoVenta, { bg: string; text: string }> = {
  [EstadoVenta.Borrador]: { bg: 'bg-gray-100', text: 'text-gray-700' },
  [EstadoVenta.Confirmada]: { bg: 'bg-blue-100', text: 'text-blue-800' },
  [EstadoVenta.Facturada]: { bg: 'bg-amber-100', text: 'text-amber-800' },
  [EstadoVenta.Pagada]: { bg: 'bg-green-100', text: 'text-green-800' },
  [EstadoVenta.Anulada]: { bg: 'bg-red-100', text: 'text-red-800' },
};

export const ESTADO_VENTA_OPTIONS = Object.values(EstadoVenta).map((v) => ({ value: v, label: ESTADO_VENTA_LABEL[v] }));

export interface DetalleVentaLote {
  id_detalle: number;
  lote: number;
  n_animales: number;
  peso_total_kg: string;
  peso_promedio_kg: string | null;
  subtotal_crc: string;
}

export interface Venta {
  id_venta: number;
  folio: string;
  cliente: number;
  cliente_nombre: string;
  fecha: string;
  estado: EstadoVenta;
  destino: string | null;
  n_animales_total: number;
  peso_total_kg: string;
  precio_kg_crc: string;
  subtotal_crc: string;
  descuentos_crc: string;
  impuestos_crc: string;
  total_crc: string;
  observaciones: string | null;
  fecha_registro: string;
  detalles: DetalleVentaLote[];
}

export interface VentaInput {
  folio: string;
  cliente: number;
  fecha: string;
  estado: EstadoVenta;
  destino?: string | null;
  precio_kg_crc: string;
  descuentos_crc?: string;
  impuestos_crc?: string;
  observaciones?: string | null;
  detalles: Array<{ lote_id: number; n_animales: number; peso_total_kg: string }>;
}

export interface LiquidacionLote {
  lote_codigo: string;
  costo_total_alimentacion: string;
  costo_total_sanidad: string;
  costo_total: string;
  ingreso_total_ventas: string;
  utilidad_bruta: string;
  margen_pct: string | null;
  detalle_ventas: Array<{
    fecha: string;
    folio: string;
    cliente: string;
    n_animales: number;
    peso_kg: string;
    subtotal_crc: string;
  }>;
}
