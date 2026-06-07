export enum TipoCliente {
  Matadero = 'MATADERO',
  Intermediario = 'INTERMEDIARIO',
  ConsumidorFinal = 'CONSUMIDOR_FINAL',
  Otro = 'OTRO',
}

export const TIPO_CLIENTE_LABEL: Record<TipoCliente, string> = {
  [TipoCliente.Matadero]: 'Matadero',
  [TipoCliente.Intermediario]: 'Intermediario',
  [TipoCliente.ConsumidorFinal]: 'Consumidor final',
  [TipoCliente.Otro]: 'Otro',
};

export const TIPO_CLIENTE_OPTIONS = Object.values(TipoCliente).map((value) => ({
  value,
  label: TIPO_CLIENTE_LABEL[value],
}));
