export enum CategoriaFarmaco {
  Antibiotico = 'ANTIBIOTICO',
  Antiparasitario = 'ANTIPARASITARIO',
  Vacuna = 'VACUNA',
  Vitamina = 'VITAMINA',
  Hormonal = 'HORMONAL',
  Desinfectante = 'DESINFECTANTE',
  Otro = 'OTRO',
}

export const CATEGORIA_FARMACO_LABEL: Record<CategoriaFarmaco, string> = {
  [CategoriaFarmaco.Antibiotico]: 'Antibiótico',
  [CategoriaFarmaco.Antiparasitario]: 'Antiparasitario',
  [CategoriaFarmaco.Vacuna]: 'Vacuna',
  [CategoriaFarmaco.Vitamina]: 'Vitamina / suplemento',
  [CategoriaFarmaco.Hormonal]: 'Hormonal',
  [CategoriaFarmaco.Desinfectante]: 'Desinfectante',
  [CategoriaFarmaco.Otro]: 'Otro',
};

export const CATEGORIA_FARMACO_OPTIONS = Object.values(CategoriaFarmaco).map((value) => ({
  value,
  label: CATEGORIA_FARMACO_LABEL[value],
}));
