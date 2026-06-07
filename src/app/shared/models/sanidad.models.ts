import { ViaAdministracion } from './via-administracion.enum';
import {
  ClasificacionPatologica, EstadoBebederos, EstadoEventoCalendario, EstadoHeces,
  EtapaObjetivoCalendario, IndiceTos, MotivoTratamiento, TipoTratamiento,
  TurnoChecklist,
} from './sanidad-enums';

export interface Tratamiento {
  id_tratamiento: number;
  tipo: TipoTratamiento;
  motivo: MotivoTratamiento;
  farmaco: number;
  lote: number | null;
  cerda: number | null;
  fecha: string;
  n_animales: number;
  dosis_por_animal: string;
  dosis_total: string;
  via: ViaAdministracion;
  periodo_retiro_dias: number;
  fecha_fin_retiro: string;
  diagnostico: string | null;
  costo_unitario_crc: string;
  costo_total_crc: string;
  observaciones: string | null;
  fecha_registro: string;
}

export interface TratamientoInput {
  tipo: TipoTratamiento;
  motivo: MotivoTratamiento;
  farmaco: number;
  lote?: number | null;
  cerda?: number | null;
  fecha: string;
  n_animales: number;
  dosis_por_animal: string;
  via: ViaAdministracion;
  diagnostico?: string | null;
  observaciones?: string | null;
}

export interface BajaAnimal {
  id_baja: number;
  lote: number | null;
  cerda: number | null;
  fecha: string;
  n_animales: number;
  clasificacion: ClasificacionPatologica;
  diagnostico: string;
  peso_promedio_kg: string | null;
  accion: string | null;
  observaciones: string | null;
  fecha_registro: string;
}

export interface BajaAnimalInput {
  lote?: number | null;
  cerda?: number | null;
  fecha: string;
  n_animales: number;
  clasificacion: ClasificacionPatologica;
  diagnostico: string;
  peso_promedio_kg?: string | null;
  accion?: string | null;
  observaciones?: string | null;
}

export interface ChecklistSanitario {
  id_checklist: number;
  lote: number;
  corral: number | null;
  fecha: string;
  turno: TurnoChecklist;
  estado_heces: EstadoHeces;
  estado_bebederos: EstadoBebederos;
  apertura_comedero_ok: boolean | null;
  temperatura_galpon_c: string | null;
  humedad_relativa_pct: string | null;
  indice_tos: IndiceTos | null;
  observaciones: string | null;
  fecha_registro: string;
}

export interface ChecklistInput {
  lote: number;
  corral?: number | null;
  fecha: string;
  turno: TurnoChecklist;
  estado_heces: EstadoHeces;
  estado_bebederos: EstadoBebederos;
  apertura_comedero_ok?: boolean | null;
  temperatura_galpon_c?: string | null;
  humedad_relativa_pct?: string | null;
  indice_tos?: IndiceTos | null;
  observaciones?: string | null;
}

export interface PlantillaCalendario {
  id_plantilla: number;
  codigo: string;
  nombre: string;
  etapa_objetivo: EtapaObjetivoCalendario;
  farmaco: number | null;
  dias_offset: number;
  via_default: ViaAdministracion | null;
  dosis_estandar: string | null;
  descripcion: string | null;
  activa: boolean;
}

export interface PlantillaCalendarioInput {
  codigo: string;
  nombre: string;
  etapa_objetivo: EtapaObjetivoCalendario;
  farmaco?: number | null;
  dias_offset: number;
  via_default?: ViaAdministracion | null;
  dosis_estandar?: string | null;
  descripcion?: string | null;
  activa: boolean;
}

export interface EventoCalendario {
  id_evento: number;
  plantilla: number;
  plantilla_nombre?: string;
  lote: number | null;
  cerda: number | null;
  fecha_programada: string;
  fecha_aplicada: string | null;
  estado: EstadoEventoCalendario;
  tratamiento: number | null;
  observaciones: string | null;
}

export interface CandadoLote {
  id_lote: number;
  candado_activo: boolean;
  fecha_fin_retiro: string | null;
  dias_restantes: number | null;
  tratamientos_activos: number;
}

export interface IncidenciaEnfermedades {
  desde: string;
  hasta: string;
  total_bajas: number;
  total_tratamientos: number;
  por_clasificacion: Array<{
    clasificacion: string;
    cantidad_bajas: number;
    porcentaje: string;
  }>;
}
