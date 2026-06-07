import { Raza } from './raza.model';

export interface Semental {
  id_semental: number;
  chapeta: string;
  raza: Raza | null;
  fecha_nacimiento: string | null;
  procedencia: string | null;
  activo: boolean;
}

export interface SementalInput {
  chapeta: string;
  raza_id: number | null;
  fecha_nacimiento: string | null;
  procedencia: string | null;
  activo: boolean;
}
