export enum MetodoServicio {
  InseminacionArtificial = 'INSEMINACION_ARTIFICIAL',
  MontaNatural = 'MONTA_NATURAL',
}

export const METODO_SERVICIO_LABEL: Record<MetodoServicio, string> = {
  [MetodoServicio.InseminacionArtificial]: 'Inseminación artificial',
  [MetodoServicio.MontaNatural]: 'Monta natural',
};

export const METODO_SERVICIO_OPTIONS = Object.values(MetodoServicio).map((value) => ({
  value, label: METODO_SERVICIO_LABEL[value],
}));
