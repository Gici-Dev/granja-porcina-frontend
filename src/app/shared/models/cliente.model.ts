import { TipoCliente } from './tipo-cliente.enum';

export interface Cliente {
  id_cliente: number;
  codigo: string;
  nombre: string;
  tipo: TipoCliente;
  identificacion: string | null;
  telefono: string | null;
  correo: string | null;
  direccion: string | null;
  activo: boolean;
  fecha_creacion: string;
}

export type ClienteInput = Omit<Cliente, 'id_cliente' | 'fecha_creacion'>;
