export enum TipoPesajeCamada {
  Nacimiento = 'NACIMIENTO',
  Intermedio = 'INTERMEDIO',
  Destete = 'DESTETE',
}

export const TIPO_PESAJE_CAMADA_LABEL: Record<TipoPesajeCamada, string> = {
  [TipoPesajeCamada.Nacimiento]: 'Nacimiento',
  [TipoPesajeCamada.Intermedio]: 'Intermedio',
  [TipoPesajeCamada.Destete]: 'Destete',
};

export const TIPO_PESAJE_CAMADA_OPTIONS = Object.values(TipoPesajeCamada).map((value) => ({
  value, label: TIPO_PESAJE_CAMADA_LABEL[value],
}));
