import { SistemaPatologico } from './sistema-patologico.enum';

export interface CausaBaja {
  id_causa: number;
  codigo: string;
  descripcion: string;
  sistema_patologico: SistemaPatologico;
  es_zoonosis: boolean;
  requiere_validacion: boolean;
  activa: boolean;
}

export type CausaBajaInput = Omit<CausaBaja, 'id_causa'>;
