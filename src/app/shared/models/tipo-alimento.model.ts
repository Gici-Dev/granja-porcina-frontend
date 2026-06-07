import { FaseObjetivo } from './fase-objetivo.enum';

export interface TipoAlimento {
  id_tipo_alimento: number;
  codigo: string;
  nombre: string;
  fase_objetivo: FaseObjetivo;
  descripcion: string | null;
  proteina_pct: string | null;
  energia_kcal_kg: string | null;
  stock_minimo_kg: string;
  activo: boolean;
  stock_actual_kg?: string;
}

export type TipoAlimentoInput = Omit<TipoAlimento, 'id_tipo_alimento' | 'stock_actual_kg'>;
