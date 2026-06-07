export enum Prioridad { Alta = 'ALTA', Media = 'MEDIA', Baja = 'BAJA' }
export const PRIORIDAD_LABEL: Record<Prioridad, string> = {
  [Prioridad.Alta]: 'Alta', [Prioridad.Media]: 'Media', [Prioridad.Baja]: 'Baja',
};
export const PRIORIDAD_COLOR: Record<Prioridad, { bg: string; text: string }> = {
  [Prioridad.Alta]: { bg: 'bg-red-100', text: 'text-red-800' },
  [Prioridad.Media]: { bg: 'bg-amber-100', text: 'text-amber-800' },
  [Prioridad.Baja]: { bg: 'bg-blue-100', text: 'text-blue-800' },
};
export const PRIORIDAD_OPTIONS = Object.values(Prioridad).map((v) => ({ value: v, label: PRIORIDAD_LABEL[v] }));

export enum CategoriaTarea {
  Sanitario = 'SANITARIO', Alimentacion = 'ALIMENTACION', Mantenimiento = 'MANTENIMIENTO',
  Reproductivo = 'REPRODUCTIVO', Limpieza = 'LIMPIEZA', Otro = 'OTRO',
}
export const CATEGORIA_TAREA_LABEL: Record<CategoriaTarea, string> = {
  [CategoriaTarea.Sanitario]: 'Sanitario', [CategoriaTarea.Alimentacion]: 'Alimentación',
  [CategoriaTarea.Mantenimiento]: 'Mantenimiento', [CategoriaTarea.Reproductivo]: 'Reproductivo',
  [CategoriaTarea.Limpieza]: 'Limpieza', [CategoriaTarea.Otro]: 'Otro',
};
export const CATEGORIA_TAREA_OPTIONS = Object.values(CategoriaTarea).map((v) => ({ value: v, label: CATEGORIA_TAREA_LABEL[v] }));

export enum EstadoTarea {
  Pendiente = 'PENDIENTE', EnProceso = 'EN_PROCESO', Completada = 'COMPLETADA',
  Atrasada = 'ATRASADA', Cancelada = 'CANCELADA', Eliminada = 'ELIMINADA',
}
export const ESTADO_TAREA_LABEL: Record<EstadoTarea, string> = {
  [EstadoTarea.Pendiente]: 'Pendiente', [EstadoTarea.EnProceso]: 'En proceso',
  [EstadoTarea.Completada]: 'Completada', [EstadoTarea.Atrasada]: 'Atrasada',
  [EstadoTarea.Cancelada]: 'Cancelada', [EstadoTarea.Eliminada]: 'Eliminada',
};
export const ESTADO_TAREA_COLOR: Record<EstadoTarea, { bg: string; text: string }> = {
  [EstadoTarea.Pendiente]: { bg: 'bg-blue-100', text: 'text-blue-800' },
  [EstadoTarea.EnProceso]: { bg: 'bg-purple-100', text: 'text-purple-800' },
  [EstadoTarea.Completada]: { bg: 'bg-green-100', text: 'text-green-800' },
  [EstadoTarea.Atrasada]: { bg: 'bg-red-100', text: 'text-red-800' },
  [EstadoTarea.Cancelada]: { bg: 'bg-gray-200', text: 'text-gray-700' },
  [EstadoTarea.Eliminada]: { bg: 'bg-gray-100', text: 'text-gray-500' },
};
export const ESTADO_TAREA_OPTIONS = Object.values(EstadoTarea).filter((v) => v !== EstadoTarea.Eliminada).map((v) => ({ value: v, label: ESTADO_TAREA_LABEL[v] }));

export enum EventoDisparador {
  Parto = 'PARTO', Inseminacion = 'INSEMINACION', Destete = 'DESTETE',
  IngresoDesarrollo = 'INGRESO_LOTE_DESARROLLO', IngresoEngorde = 'INGRESO_LOTE_ENGORDE',
  Recurrente = 'RECURRENTE',
}
export const EVENTO_DISPARADOR_LABEL: Record<EventoDisparador, string> = {
  [EventoDisparador.Parto]: 'Parto', [EventoDisparador.Inseminacion]: 'Inseminación',
  [EventoDisparador.Destete]: 'Destete', [EventoDisparador.IngresoDesarrollo]: 'Ingreso a desarrollo',
  [EventoDisparador.IngresoEngorde]: 'Ingreso a engorde', [EventoDisparador.Recurrente]: 'Recurrente',
};
export const EVENTO_DISPARADOR_OPTIONS = Object.values(EventoDisparador).map((v) => ({ value: v, label: EVENTO_DISPARADOR_LABEL[v] }));

export interface Tarea {
  id_tarea: number;
  titulo: string;
  descripcion: string | null;
  prioridad: Prioridad;
  categoria: CategoriaTarea;
  estado: EstadoTarea;
  fecha_vencimiento: string;
  fecha_inicio_real: string | null;
  fecha_completada: string | null;
  hora_ejecucion: string | null;
  requiere_evidencia: boolean;
  foto_evidencia_url: string | null;
  observaciones: string | null;
  es_automatica: boolean;
  responsable: number | null;
  responsable_correo: string | null;
  creador: number | null;
  creador_correo: string | null;
  fecha_creacion: string;
}

export interface TareaInput {
  titulo: string;
  descripcion?: string | null;
  prioridad: Prioridad;
  categoria: CategoriaTarea;
  fecha_vencimiento: string;
  requiere_evidencia: boolean;
  responsable?: number | null;
  observaciones?: string | null;
}

export interface CierreTareaInput {
  hora_ejecucion?: string | null;
  observaciones?: string | null;
  foto_evidencia_url?: string | null;
}

export interface PlantillaWorkflow {
  id_plantilla: number;
  codigo: string;
  evento_disparador: EventoDisparador;
  descripcion: string | null;
  activa: boolean;
}

export interface PlantillaWorkflowInput {
  codigo: string;
  evento_disparador: EventoDisparador;
  descripcion?: string | null;
  activa: boolean;
}

export interface PlantillaTarea {
  id_plantilla_tarea: number;
  plantilla: number;
  titulo: string;
  descripcion: string | null;
  dias_offset: number;
  prioridad: Prioridad;
  categoria: CategoriaTarea;
  requiere_evidencia: boolean;
  rol_responsable: number | null;
  activa: boolean;
}

export interface PlantillaTareaInput {
  plantilla: number;
  titulo: string;
  descripcion?: string | null;
  dias_offset: number;
  prioridad: Prioridad;
  categoria: CategoriaTarea;
  requiere_evidencia: boolean;
  rol_responsable?: number | null;
  activa: boolean;
}

export interface GenerarTareasInput {
  evento_disparador: EventoDisparador;
  fecha_evento: string;
  entidad_origen?: string | null;
  id_entidad_origen?: number | null;
  id_responsable?: number | null;
}
