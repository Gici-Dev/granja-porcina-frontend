import { Sexo } from './sexo.enum';

export interface Lechon {
  id_lechon: number;
  camada: number;
  identificador: string | null;
  sexo: Sexo | null;
  peso_nacer_g: string | null;
  peso_destete_kg: string | null;
  bajo_peso: boolean;
  castrado: boolean;
  fecha_castracion: string | null;
  vivo: boolean;
  fecha_baja: string | null;
  causa_baja: number | null;
  observaciones: string | null;
}

export interface LechonInput {
  camada: number;
  identificador?: string | null;
  sexo?: Sexo | null;
  peso_nacer_g?: string | null;
  peso_destete_kg?: string | null;
  castrado?: boolean;
  fecha_castracion?: string | null;
  observaciones?: string | null;
}
