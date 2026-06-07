export enum EstadoReproductivo {
  Vacia = 'VACIA',
  EnEsperaCelo = 'EN_ESPERA_CELO',
  Servida = 'SERVIDA',
  Gestante = 'GESTANTE',
  Parturienta = 'PARTURIENTA',
  Lactante = 'LACTANTE',
  Desecho = 'DESECHO',
  Baja = 'BAJA',
}

export const ESTADO_REPRODUCTIVO_LABEL: Record<EstadoReproductivo, string> = {
  [EstadoReproductivo.Vacia]: 'Vacía',
  [EstadoReproductivo.EnEsperaCelo]: 'En espera de celo',
  [EstadoReproductivo.Servida]: 'Servida',
  [EstadoReproductivo.Gestante]: 'Gestante',
  [EstadoReproductivo.Parturienta]: 'Parturienta',
  [EstadoReproductivo.Lactante]: 'Lactante',
  [EstadoReproductivo.Desecho]: 'Desecho',
  [EstadoReproductivo.Baja]: 'Baja',
};

export const ESTADO_REPRODUCTIVO_OPTIONS = Object.values(EstadoReproductivo).map((value) => ({
  value,
  label: ESTADO_REPRODUCTIVO_LABEL[value],
}));

export const ESTADO_REPRODUCTIVO_COLOR: Record<EstadoReproductivo, { bg: string; text: string }> = {
  [EstadoReproductivo.Vacia]: { bg: 'bg-gray-100', text: 'text-gray-700' },
  [EstadoReproductivo.EnEsperaCelo]: { bg: 'bg-blue-100', text: 'text-blue-800' },
  [EstadoReproductivo.Servida]: { bg: 'bg-purple-100', text: 'text-purple-800' },
  [EstadoReproductivo.Gestante]: { bg: 'bg-pink-100', text: 'text-pink-800' },
  [EstadoReproductivo.Parturienta]: { bg: 'bg-amber-100', text: 'text-amber-800' },
  [EstadoReproductivo.Lactante]: { bg: 'bg-green-100', text: 'text-green-800' },
  [EstadoReproductivo.Desecho]: { bg: 'bg-orange-100', text: 'text-orange-800' },
  [EstadoReproductivo.Baja]: { bg: 'bg-red-100', text: 'text-red-800' },
};
