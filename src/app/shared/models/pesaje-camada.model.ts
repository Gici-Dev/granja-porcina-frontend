import { TipoPesajeCamada } from './tipo-pesaje-camada.enum';

export interface PesajeCamada {
  id_pesaje: number;
  camada: number;
  fecha: string;
  tipo: TipoPesajeCamada;
  peso_total_kg: string | null;
  peso_promedio_kg: string | null;
  n_lechones: number;
  observaciones: string | null;
  usuario: number | null;
  fecha_registro: string;
}

export interface PesajeCamadaInput {
  camada: number;
  fecha: string;
  tipo: TipoPesajeCamada;
  peso_total_kg?: string | null;
  peso_promedio_kg?: string | null;
  n_lechones: number;
  observaciones?: string | null;
}
