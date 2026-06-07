export enum ViaAdministracion {
  Intramuscular = 'INTRAMUSCULAR',
  Subcutanea = 'SUBCUTANEA',
  Oral = 'ORAL',
  Topica = 'TOPICA',
  Intranasal = 'INTRANASAL',
  Otra = 'OTRA',
}

export const VIA_ADMINISTRACION_LABEL: Record<ViaAdministracion, string> = {
  [ViaAdministracion.Intramuscular]: 'Intramuscular',
  [ViaAdministracion.Subcutanea]: 'Subcutánea',
  [ViaAdministracion.Oral]: 'Oral',
  [ViaAdministracion.Topica]: 'Tópica',
  [ViaAdministracion.Intranasal]: 'Intranasal',
  [ViaAdministracion.Otra]: 'Otra',
};

export const VIA_ADMINISTRACION_OPTIONS = Object.values(ViaAdministracion).map((value) => ({
  value,
  label: VIA_ADMINISTRACION_LABEL[value],
}));
