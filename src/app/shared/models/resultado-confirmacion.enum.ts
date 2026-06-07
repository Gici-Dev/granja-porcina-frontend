export enum ResultadoConfirmacion {
  Positivo = 'POSITIVO',
  Negativo = 'NEGATIVO',
  Dudoso = 'DUDOSO',
}

export const RESULTADO_CONFIRMACION_LABEL: Record<ResultadoConfirmacion, string> = {
  [ResultadoConfirmacion.Positivo]: 'Positivo',
  [ResultadoConfirmacion.Negativo]: 'Negativo',
  [ResultadoConfirmacion.Dudoso]: 'Dudoso',
};

export const RESULTADO_CONFIRMACION_COLOR: Record<ResultadoConfirmacion, { bg: string; text: string }> = {
  [ResultadoConfirmacion.Positivo]: { bg: 'bg-green-100', text: 'text-green-800' },
  [ResultadoConfirmacion.Negativo]: { bg: 'bg-red-100', text: 'text-red-800' },
  [ResultadoConfirmacion.Dudoso]: { bg: 'bg-amber-100', text: 'text-amber-800' },
};

export const RESULTADO_CONFIRMACION_OPTIONS = Object.values(ResultadoConfirmacion).map((value) => ({
  value, label: RESULTADO_CONFIRMACION_LABEL[value],
}));
