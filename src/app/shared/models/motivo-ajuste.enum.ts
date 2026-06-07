export enum MotivoAjuste {
  Merma = 'MERMA',
  Dano = 'DANO',
  Conteo = 'CONTEO',
  Correccion = 'CORRECCION',
  Otro = 'OTRO',
}

export const MOTIVO_AJUSTE_LABEL: Record<MotivoAjuste, string> = {
  [MotivoAjuste.Merma]: 'Merma / desperdicio',
  [MotivoAjuste.Dano]: 'Daño o contaminación',
  [MotivoAjuste.Conteo]: 'Ajuste por conteo físico',
  [MotivoAjuste.Correccion]: 'Corrección de registro',
  [MotivoAjuste.Otro]: 'Otro',
};

export const MOTIVO_AJUSTE_OPTIONS = Object.values(MotivoAjuste).map((value) => ({
  value,
  label: MOTIVO_AJUSTE_LABEL[value],
}));
