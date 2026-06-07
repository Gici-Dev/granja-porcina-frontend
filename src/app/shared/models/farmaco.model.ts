import { CategoriaFarmaco } from './categoria-farmaco.enum';
import { ViaAdministracion } from './via-administracion.enum';

export interface Farmaco {
  id_farmaco: number;
  codigo: string;
  nombre_comercial: string;
  principio_activo: string;
  categoria: CategoriaFarmaco;
  via_default: ViaAdministracion | null;
  dosis_estandar: string | null;
  unidad: string;
  periodo_retiro_dias: number;
  presentacion: string | null;
  stock_minimo: string;
  activo: boolean;
}

export type FarmacoInput = Omit<Farmaco, 'id_farmaco'>;
