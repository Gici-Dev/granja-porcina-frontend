export enum EstadoCamada {
  Lactancia = 'LACTANCIA',
  Destetada = 'DESTETADA',
  Trasladada = 'TRASLADADA',
  Cerrada = 'CERRADA',
}

export const ESTADO_CAMADA_LABEL: Record<EstadoCamada, string> = {
  [EstadoCamada.Lactancia]: 'Lactancia',
  [EstadoCamada.Destetada]: 'Destetada',
  [EstadoCamada.Trasladada]: 'Trasladada',
  [EstadoCamada.Cerrada]: 'Cerrada',
};

export const ESTADO_CAMADA_COLOR: Record<EstadoCamada, { bg: string; text: string }> = {
  [EstadoCamada.Lactancia]: { bg: 'bg-green-100', text: 'text-green-800' },
  [EstadoCamada.Destetada]: { bg: 'bg-blue-100', text: 'text-blue-800' },
  [EstadoCamada.Trasladada]: { bg: 'bg-amber-100', text: 'text-amber-800' },
  [EstadoCamada.Cerrada]: { bg: 'bg-gray-200', text: 'text-gray-700' },
};

export const ESTADO_CAMADA_OPTIONS = Object.values(EstadoCamada).map((value) => ({
  value, label: ESTADO_CAMADA_LABEL[value],
}));
