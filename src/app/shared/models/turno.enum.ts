export enum Turno {
  Manana = 'MANANA',
  Tarde = 'TARDE',
  Noche = 'NOCHE',
}

export const TURNO_LABEL: Record<Turno, string> = {
  [Turno.Manana]: 'Mañana',
  [Turno.Tarde]: 'Tarde',
  [Turno.Noche]: 'Noche',
};

export const TURNO_OPTIONS = Object.values(Turno).map((value) => ({
  value, label: TURNO_LABEL[value],
}));
