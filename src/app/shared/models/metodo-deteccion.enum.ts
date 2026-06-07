export enum MetodoDeteccion {
  ReceloMacho = 'RECELO_MACHO',
  Observacion = 'OBSERVACION',
  Otro = 'OTRO',
}

export const METODO_DETECCION_LABEL: Record<MetodoDeteccion, string> = {
  [MetodoDeteccion.ReceloMacho]: 'Recelo con macho',
  [MetodoDeteccion.Observacion]: 'Observación',
  [MetodoDeteccion.Otro]: 'Otro',
};

export const METODO_DETECCION_OPTIONS = Object.values(MetodoDeteccion).map((value) => ({
  value, label: METODO_DETECCION_LABEL[value],
}));
