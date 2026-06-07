import { Cerda } from './cerda.model';
import { Semental } from './semental.model';
import { EstadoCiclo } from './estado-ciclo.enum';
import { MetodoDeteccion } from './metodo-deteccion.enum';
import { MetodoServicio } from './metodo-servicio.enum';

export interface Ciclo {
  id_ciclo: number;
  cerda: number;
  cerda_detalle?: Cerda;
  fecha_celo: string | null;
  metodo_deteccion: MetodoDeteccion | null;
  fecha_servicio: string;
  metodo_servicio: MetodoServicio;
  dosis_aplicadas: number | null;
  semental: number | null;
  semental_detalle?: Semental | null;
  fpp: string;
  estado: EstadoCiclo;
  fecha_falla: string | null;
  causa_falla: string | null;
  observaciones: string | null;
  fecha_registro: string;
}

export interface CicloInput {
  cerda: number;
  fecha_celo: string | null;
  metodo_deteccion: MetodoDeteccion | null;
  fecha_servicio: string;
  metodo_servicio: MetodoServicio;
  dosis_aplicadas: number | null;
  semental: number | null;
  observaciones: string | null;
}
