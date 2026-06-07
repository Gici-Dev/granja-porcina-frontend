export enum EstadoLote {
  Activo = 'ACTIVO',
  EnDesarrollo = 'EN_DESARROLLO',
  EnEngorde = 'EN_ENGORDE',
  ListoVenta = 'LISTO_VENTA',
  CerradoVendido = 'CERRADO_VENDIDO',
  CerradoBaja = 'CERRADO_BAJA',
}

export const ESTADO_LOTE_LABEL: Record<EstadoLote, string> = {
  [EstadoLote.Activo]: 'Activo',
  [EstadoLote.EnDesarrollo]: 'En desarrollo',
  [EstadoLote.EnEngorde]: 'En engorde',
  [EstadoLote.ListoVenta]: 'Listo para venta',
  [EstadoLote.CerradoVendido]: 'Cerrado — vendido',
  [EstadoLote.CerradoBaja]: 'Cerrado — baja',
};

export const ESTADO_LOTE_COLOR: Record<EstadoLote, { bg: string; text: string }> = {
  [EstadoLote.Activo]: { bg: 'bg-blue-100', text: 'text-blue-800' },
  [EstadoLote.EnDesarrollo]: { bg: 'bg-amber-100', text: 'text-amber-800' },
  [EstadoLote.EnEngorde]: { bg: 'bg-purple-100', text: 'text-purple-800' },
  [EstadoLote.ListoVenta]: { bg: 'bg-green-100', text: 'text-green-800' },
  [EstadoLote.CerradoVendido]: { bg: 'bg-gray-200', text: 'text-gray-700' },
  [EstadoLote.CerradoBaja]: { bg: 'bg-red-100', text: 'text-red-800' },
};

export const ESTADO_LOTE_OPTIONS = Object.values(EstadoLote).map((value) => ({
  value, label: ESTADO_LOTE_LABEL[value],
}));
