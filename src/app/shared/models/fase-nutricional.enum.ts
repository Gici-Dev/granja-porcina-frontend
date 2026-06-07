export enum FaseNutricional {
  PreIniciador1 = 'PRE_INICIADOR_1',
  PreIniciador2 = 'PRE_INICIADOR_2',
  PreIniciador3 = 'PRE_INICIADOR_3',
  Inicio = 'INICIO',
  Desarrollo = 'DESARROLLO',
  Finalizacion = 'FINALIZACION',
}

export const FASE_NUTRICIONAL_LABEL: Record<FaseNutricional, string> = {
  [FaseNutricional.PreIniciador1]: 'Pre-iniciador 1',
  [FaseNutricional.PreIniciador2]: 'Pre-iniciador 2',
  [FaseNutricional.PreIniciador3]: 'Pre-iniciador 3',
  [FaseNutricional.Inicio]: 'Inicio',
  [FaseNutricional.Desarrollo]: 'Desarrollo',
  [FaseNutricional.Finalizacion]: 'Finalización',
};

export const FASE_NUTRICIONAL_OPTIONS = Object.values(FaseNutricional).map((value) => ({
  value, label: FASE_NUTRICIONAL_LABEL[value],
}));
