export enum MetodoConfirmacion {
  Ecografia = 'ECOGRAFIA',
  Visual = 'VISUAL',
  Recelo = 'RECELO',
}

export const METODO_CONFIRMACION_LABEL: Record<MetodoConfirmacion, string> = {
  [MetodoConfirmacion.Ecografia]: 'Ecografía',
  [MetodoConfirmacion.Visual]: 'Visual',
  [MetodoConfirmacion.Recelo]: 'Recelo',
};

export const METODO_CONFIRMACION_OPTIONS = Object.values(MetodoConfirmacion).map((value) => ({
  value, label: METODO_CONFIRMACION_LABEL[value],
}));
