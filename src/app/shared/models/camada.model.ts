import { CalificacionCerda } from './calificacion-cerda.enum';
import { EstadoCamada } from './estado-camada.enum';
import { Lechon } from './lechon.model';

export interface Camada {
  id_camada: number;
  parto: number;
  cerda: number;
  codigo: string;
  fecha_nacimiento: string;
  fecha_destete: string | null;
  lechones_iniciales: number;
  lechones_actuales: number;
  lechones_destetados: number | null;
  peso_total_destete_kg: string | null;
  peso_promedio_destete_kg: string | null;
  gmd_lactancia_g: string | null;
  calificacion_cerda: CalificacionCerda;
  estado: EstadoCamada;
  fecha_creacion: string;
  lechones: Lechon[];
}

export interface CamadaUpdate {
  estado?: EstadoCamada;
  fecha_destete?: string | null;
  peso_total_destete_kg?: string | null;
  peso_promedio_destete_kg?: string | null;
}

export interface BajaLechonInput {
  lechon_id?: number | null;
  identificador?: string | null;
  cantidad?: number;
  id_causa_baja: number;
  fecha: string;
  observaciones?: string | null;
}
