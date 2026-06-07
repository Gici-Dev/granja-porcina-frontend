export enum CalificacionCerda {
  Top = 'TOP',
  Productiva = 'PRODUCTIVA',
  Baja = 'BAJA',
  SinDato = 'SIN_DATO',
}

export const CALIFICACION_CERDA_LABEL: Record<CalificacionCerda, string> = {
  [CalificacionCerda.Top]: 'Top',
  [CalificacionCerda.Productiva]: 'Productiva',
  [CalificacionCerda.Baja]: 'Baja productividad',
  [CalificacionCerda.SinDato]: 'Sin dato',
};

export const CALIFICACION_CERDA_COLOR: Record<CalificacionCerda, { bg: string; text: string }> = {
  [CalificacionCerda.Top]: { bg: 'bg-green-100', text: 'text-green-800' },
  [CalificacionCerda.Productiva]: { bg: 'bg-blue-100', text: 'text-blue-800' },
  [CalificacionCerda.Baja]: { bg: 'bg-red-100', text: 'text-red-800' },
  [CalificacionCerda.SinDato]: { bg: 'bg-gray-100', text: 'text-gray-600' },
};
