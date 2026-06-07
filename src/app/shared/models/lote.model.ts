import { EstadoLote } from './estado-lote.enum';
import { FaseNutricional } from './fase-nutricional.enum';
import { TipoLote } from './tipo-lote.enum';

export interface Lote {
  id_lote: number;
  codigo: string;
  tipo: TipoLote;
  corral_actual: number | null;
  lote_origen: number | null;
  fecha_ingreso: string;
  fecha_cierre: string | null;
  n_animales_inicial: number;
  n_animales_actual: number;
  peso_promedio_entrada_kg: string;
  peso_promedio_actual_kg: string | null;
  peso_promedio_salida_kg: string | null;
  fase_nutricional: FaseNutricional | null;
  gmd_acumulada_g: string | null;
  ic_acumulado: string | null;
  estado: EstadoLote;
  candado_sanitario_activo: boolean;
  fecha_proyectada_venta: string | null;
  observaciones: string | null;
  fecha_creacion: string;
}

export interface LoteInput {
  codigo: string;
  tipo: TipoLote;
  corral_actual: number | null;
  lote_origen: number | null;
  fecha_ingreso: string;
  n_animales_inicial: number;
  n_animales_actual: number;
  peso_promedio_entrada_kg: string;
  fase_nutricional: FaseNutricional | null;
  estado: EstadoLote;
  observaciones: string | null;
}
