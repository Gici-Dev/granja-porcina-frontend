export enum TipoPesajeLote {
  Entrada = 'ENTRADA',
  Muestreo = 'MUESTREO',
  Salida = 'SALIDA',
  Venta = 'VENTA',
}

export const TIPO_PESAJE_LOTE_LABEL: Record<TipoPesajeLote, string> = {
  [TipoPesajeLote.Entrada]: 'Entrada',
  [TipoPesajeLote.Muestreo]: 'Muestreo',
  [TipoPesajeLote.Salida]: 'Salida',
  [TipoPesajeLote.Venta]: 'Venta',
};

export const TIPO_PESAJE_LOTE_OPTIONS = Object.values(TipoPesajeLote).map((value) => ({
  value, label: TIPO_PESAJE_LOTE_LABEL[value],
}));
