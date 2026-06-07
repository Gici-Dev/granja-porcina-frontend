export enum TipoLote {
  Desarrollo = 'DESARROLLO',
  Engorde = 'ENGORDE',
}

export const TIPO_LOTE_LABEL: Record<TipoLote, string> = {
  [TipoLote.Desarrollo]: 'Desarrollo',
  [TipoLote.Engorde]: 'Engorde',
};

export const TIPO_LOTE_OPTIONS = Object.values(TipoLote).map((value) => ({
  value, label: TIPO_LOTE_LABEL[value],
}));
