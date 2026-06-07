export enum EstadoCiclo {
  Servida = 'SERVIDA',
  Confirmada = 'CONFIRMADA',
  Gestante = 'GESTANTE',
  FallaConcepcion = 'FALLA_CONCEPCION',
  Reabsorcion = 'REABSORCION',
  Parto = 'PARTO',
  Aborto = 'ABORTO',
  Cancelado = 'CANCELADO',
}

export const ESTADO_CICLO_LABEL: Record<EstadoCiclo, string> = {
  [EstadoCiclo.Servida]: 'Servida',
  [EstadoCiclo.Confirmada]: 'Confirmada',
  [EstadoCiclo.Gestante]: 'Gestante',
  [EstadoCiclo.FallaConcepcion]: 'Falla de concepción',
  [EstadoCiclo.Reabsorcion]: 'Reabsorción',
  [EstadoCiclo.Parto]: 'Parto',
  [EstadoCiclo.Aborto]: 'Aborto',
  [EstadoCiclo.Cancelado]: 'Cancelado',
};

export const ESTADO_CICLO_COLOR: Record<EstadoCiclo, { bg: string; text: string }> = {
  [EstadoCiclo.Servida]: { bg: 'bg-purple-100', text: 'text-purple-800' },
  [EstadoCiclo.Confirmada]: { bg: 'bg-blue-100', text: 'text-blue-800' },
  [EstadoCiclo.Gestante]: { bg: 'bg-pink-100', text: 'text-pink-800' },
  [EstadoCiclo.FallaConcepcion]: { bg: 'bg-amber-100', text: 'text-amber-800' },
  [EstadoCiclo.Reabsorcion]: { bg: 'bg-orange-100', text: 'text-orange-800' },
  [EstadoCiclo.Parto]: { bg: 'bg-green-100', text: 'text-green-800' },
  [EstadoCiclo.Aborto]: { bg: 'bg-red-100', text: 'text-red-800' },
  [EstadoCiclo.Cancelado]: { bg: 'bg-gray-200', text: 'text-gray-700' },
};

export const ESTADO_CICLO_OPTIONS = Object.values(EstadoCiclo).map((value) => ({
  value, label: ESTADO_CICLO_LABEL[value],
}));
