import { MotivoAjuste } from './motivo-ajuste.enum';

export interface AjusteInventario {
  id_ajuste: number;
  tipo_alimento: number;
  tipo_alimento_codigo?: string;
  tipo_alimento_nombre?: string;
  fecha: string;
  motivo: MotivoAjuste;
  delta_kg: string;
  stock_antes_kg: string;
  stock_despues_kg: string;
  observaciones: string;
  fecha_registro: string;
}

export interface AjusteInventarioInput {
  tipo_alimento: number;
  fecha: string;
  motivo: MotivoAjuste;
  delta_kg: string;
  observaciones: string;
}
