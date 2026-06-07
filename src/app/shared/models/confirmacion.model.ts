import { Ciclo } from './ciclo.model';
import { MetodoConfirmacion } from './metodo-confirmacion.enum';
import { ResultadoConfirmacion } from './resultado-confirmacion.enum';

export interface Confirmacion {
  id_confirmacion: number;
  ciclo: number;
  ciclo_detalle?: Ciclo;
  fecha: string;
  metodo: MetodoConfirmacion;
  resultado: ResultadoConfirmacion;
  dia_postservicio: number | null;
  observaciones: string | null;
  fecha_registro: string;
}

export interface ConfirmacionInput {
  ciclo: number;
  fecha: string;
  metodo: MetodoConfirmacion;
  resultado: ResultadoConfirmacion;
  dia_postservicio: number | null;
  observaciones: string | null;
}
