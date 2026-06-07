import { Raza } from './raza.model';
import { CausaBaja } from './causa-baja.model';
import { EstadoReproductivo } from './estado-reproductivo.enum';

export interface Cerda {
  id_cerda: number;
  chapeta: string;
  raza: Raza | null;
  fecha_nacimiento: string;
  fecha_ingreso: string;
  procedencia: string | null;
  es_reemplazo: boolean;
  numero_partos: number;
  estado_reproductivo: EstadoReproductivo;
  activa: boolean;
  fecha_baja: string | null;
  causa_baja: CausaBaja | number | null;
  motivo_baja: string | null;
  observaciones: string | null;
  fecha_creacion: string;
  fecha_modificacion: string;
}

export interface CerdaInput {
  chapeta: string;
  raza_id: number | null;
  fecha_nacimiento: string;
  procedencia: string | null;
  es_reemplazo: boolean;
  observaciones: string | null;
}

export interface BajaCerdaInput {
  id_causa_baja: number;
  fecha_baja?: string;
  motivo_baja?: string;
}
