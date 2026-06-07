export enum FaseObjetivo {
  PreIniciador1 = 'PRE_INICIADOR_1',
  PreIniciador2 = 'PRE_INICIADOR_2',
  PreIniciador3 = 'PRE_INICIADOR_3',
  Inicio = 'INICIO',
  Desarrollo = 'DESARROLLO',
  Finalizacion = 'FINALIZACION',
  Gestacion = 'GESTACION',
  Lactancia = 'LACTANCIA',
}

export const FASE_OBJETIVO_LABEL: Record<FaseObjetivo, string> = {
  [FaseObjetivo.PreIniciador1]: 'Pre-iniciador 1',
  [FaseObjetivo.PreIniciador2]: 'Pre-iniciador 2',
  [FaseObjetivo.PreIniciador3]: 'Pre-iniciador 3',
  [FaseObjetivo.Inicio]: 'Inicio',
  [FaseObjetivo.Desarrollo]: 'Desarrollo',
  [FaseObjetivo.Finalizacion]: 'Finalización',
  [FaseObjetivo.Gestacion]: 'Gestación',
  [FaseObjetivo.Lactancia]: 'Lactancia',
};

export const FASE_OBJETIVO_OPTIONS = Object.values(FaseObjetivo).map((value) => ({
  value,
  label: FASE_OBJETIVO_LABEL[value],
}));
