// === Tratamiento ===
export enum TipoTratamiento { Individual = 'INDIVIDUAL', Grupal = 'GRUPAL' }
export const TIPO_TRATAMIENTO_LABEL: Record<TipoTratamiento, string> = {
  [TipoTratamiento.Individual]: 'Individual',
  [TipoTratamiento.Grupal]: 'Grupal',
};
export const TIPO_TRATAMIENTO_OPTIONS = Object.values(TipoTratamiento).map((v) => ({ value: v, label: TIPO_TRATAMIENTO_LABEL[v] }));

export enum MotivoTratamiento {
  Profilaxis = 'PROFILAXIS', Curativo = 'CURATIVO',
  Vacunacion = 'VACUNACION', Desparasitacion = 'DESPARASITACION', Otro = 'OTRO',
}
export const MOTIVO_TRATAMIENTO_LABEL: Record<MotivoTratamiento, string> = {
  [MotivoTratamiento.Profilaxis]: 'Profilaxis',
  [MotivoTratamiento.Curativo]: 'Curativo',
  [MotivoTratamiento.Vacunacion]: 'Vacunación',
  [MotivoTratamiento.Desparasitacion]: 'Desparasitación',
  [MotivoTratamiento.Otro]: 'Otro',
};
export const MOTIVO_TRATAMIENTO_OPTIONS = Object.values(MotivoTratamiento).map((v) => ({ value: v, label: MOTIVO_TRATAMIENTO_LABEL[v] }));

// === Baja Animal ===
export enum ClasificacionPatologica {
  Respiratoria = 'RESPIRATORIA', Digestiva = 'DIGESTIVA',
  Locomotora = 'LOCOMOTORA', Reproductiva = 'REPRODUCTIVA',
  Sistemica = 'SISTEMICA', Accidente = 'ACCIDENTE', Otro = 'OTRO',
}
export const CLASIFICACION_PATOLOGICA_LABEL: Record<ClasificacionPatologica, string> = {
  [ClasificacionPatologica.Respiratoria]: 'Respiratoria',
  [ClasificacionPatologica.Digestiva]: 'Digestiva',
  [ClasificacionPatologica.Locomotora]: 'Locomotora',
  [ClasificacionPatologica.Reproductiva]: 'Reproductiva',
  [ClasificacionPatologica.Sistemica]: 'Sistémica/infecciosa',
  [ClasificacionPatologica.Accidente]: 'Accidente/trauma',
  [ClasificacionPatologica.Otro]: 'Otro',
};
export const CLASIFICACION_PATOLOGICA_OPTIONS = Object.values(ClasificacionPatologica).map((v) => ({ value: v, label: CLASIFICACION_PATOLOGICA_LABEL[v] }));

// === Checklist ===
export enum TurnoChecklist { Manana = 'MANANA', Tarde = 'TARDE', Noche = 'NOCHE' }
export const TURNO_CHECKLIST_LABEL: Record<TurnoChecklist, string> = {
  [TurnoChecklist.Manana]: 'Mañana',
  [TurnoChecklist.Tarde]: 'Tarde',
  [TurnoChecklist.Noche]: 'Noche',
};
export const TURNO_CHECKLIST_OPTIONS = Object.values(TurnoChecklist).map((v) => ({ value: v, label: TURNO_CHECKLIST_LABEL[v] }));

export enum EstadoHeces { Normal = 'NORMAL', Alerta = 'ALERTA', Critico = 'CRITICO' }
export const ESTADO_HECES_LABEL: Record<EstadoHeces, string> = {
  [EstadoHeces.Normal]: 'Normal',
  [EstadoHeces.Alerta]: 'Alerta (pastosas)',
  [EstadoHeces.Critico]: 'Crítico (diarrea)',
};
export const ESTADO_HECES_OPTIONS = Object.values(EstadoHeces).map((v) => ({ value: v, label: ESTADO_HECES_LABEL[v] }));

export enum EstadoBebederos { Limpio = 'LIMPIO', Sucio = 'SUCIO', Danado = 'DANADO' }
export const ESTADO_BEBEDEROS_LABEL: Record<EstadoBebederos, string> = {
  [EstadoBebederos.Limpio]: 'Limpio',
  [EstadoBebederos.Sucio]: 'Sucio',
  [EstadoBebederos.Danado]: 'Dañado',
};
export const ESTADO_BEBEDEROS_OPTIONS = Object.values(EstadoBebederos).map((v) => ({ value: v, label: ESTADO_BEBEDEROS_LABEL[v] }));

export enum IndiceTos { No = 'NO', Leve = 'LEVE', Frecuente = 'FRECUENTE' }
export const INDICE_TOS_LABEL: Record<IndiceTos, string> = {
  [IndiceTos.No]: 'No',
  [IndiceTos.Leve]: 'Leve',
  [IndiceTos.Frecuente]: 'Frecuente',
};
export const INDICE_TOS_OPTIONS = Object.values(IndiceTos).map((v) => ({ value: v, label: INDICE_TOS_LABEL[v] }));

// === Calendario ===
export enum EtapaObjetivoCalendario {
  PreServicio = 'PRE_SERVICIO', Gestacion = 'GESTACION', Lactancia = 'LACTANCIA',
  Desarrollo = 'DESARROLLO', Engorde = 'ENGORDE', Otro = 'OTRO',
}
export const ETAPA_CALENDARIO_LABEL: Record<EtapaObjetivoCalendario, string> = {
  [EtapaObjetivoCalendario.PreServicio]: 'Pre-servicio',
  [EtapaObjetivoCalendario.Gestacion]: 'Gestación',
  [EtapaObjetivoCalendario.Lactancia]: 'Lactancia',
  [EtapaObjetivoCalendario.Desarrollo]: 'Desarrollo',
  [EtapaObjetivoCalendario.Engorde]: 'Engorde',
  [EtapaObjetivoCalendario.Otro]: 'Otro',
};
export const ETAPA_CALENDARIO_OPTIONS = Object.values(EtapaObjetivoCalendario).map((v) => ({ value: v, label: ETAPA_CALENDARIO_LABEL[v] }));

export enum EstadoEventoCalendario {
  Pendiente = 'PENDIENTE', Aplicado = 'APLICADO',
  Vencido = 'VENCIDO', Cancelado = 'CANCELADO',
}
export const ESTADO_EVENTO_LABEL: Record<EstadoEventoCalendario, string> = {
  [EstadoEventoCalendario.Pendiente]: 'Pendiente',
  [EstadoEventoCalendario.Aplicado]: 'Aplicado',
  [EstadoEventoCalendario.Vencido]: 'Vencido',
  [EstadoEventoCalendario.Cancelado]: 'Cancelado',
};
export const ESTADO_EVENTO_COLOR: Record<EstadoEventoCalendario, { bg: string; text: string }> = {
  [EstadoEventoCalendario.Pendiente]: { bg: 'bg-blue-100', text: 'text-blue-800' },
  [EstadoEventoCalendario.Aplicado]: { bg: 'bg-green-100', text: 'text-green-800' },
  [EstadoEventoCalendario.Vencido]: { bg: 'bg-red-100', text: 'text-red-800' },
  [EstadoEventoCalendario.Cancelado]: { bg: 'bg-gray-200', text: 'text-gray-700' },
};
export const ESTADO_EVENTO_OPTIONS = Object.values(EstadoEventoCalendario).map((v) => ({ value: v, label: ESTADO_EVENTO_LABEL[v] }));
