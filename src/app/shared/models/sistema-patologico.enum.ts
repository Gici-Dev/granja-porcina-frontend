export enum SistemaPatologico {
  Reproductivo = 'REPRODUCTIVO',
  Digestivo = 'DIGESTIVO',
  Respiratorio = 'RESPIRATORIO',
  Musculoesqueletico = 'MUSCULOESQUELETICO',
  Metabolico = 'METABOLICO',
  Comportamiento = 'COMPORTAMIENTO',
  Trauma = 'TRAUMA',
  Congenita = 'CONGENITA',
  Otra = 'OTRA',
}

export const SISTEMA_PATOLOGICO_LABEL: Record<SistemaPatologico, string> = {
  [SistemaPatologico.Reproductivo]: 'Reproductivo',
  [SistemaPatologico.Digestivo]: 'Digestivo',
  [SistemaPatologico.Respiratorio]: 'Respiratorio',
  [SistemaPatologico.Musculoesqueletico]: 'Musculoesquelético',
  [SistemaPatologico.Metabolico]: 'Metabólico',
  [SistemaPatologico.Comportamiento]: 'Comportamiento',
  [SistemaPatologico.Trauma]: 'Trauma',
  [SistemaPatologico.Congenita]: 'Congénita',
  [SistemaPatologico.Otra]: 'Otra',
};

export const SISTEMA_PATOLOGICO_OPTIONS = Object.values(SistemaPatologico).map((value) => ({
  value,
  label: SISTEMA_PATOLOGICO_LABEL[value],
}));
