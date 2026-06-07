export enum Sexo {
  Macho = 'M',
  Hembra = 'H',
}

export const SEXO_LABEL: Record<Sexo, string> = {
  [Sexo.Macho]: 'Macho',
  [Sexo.Hembra]: 'Hembra',
};

export const SEXO_OPTIONS = Object.values(Sexo).map((value) => ({
  value, label: SEXO_LABEL[value],
}));
