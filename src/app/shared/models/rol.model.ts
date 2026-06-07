import { Role } from './role.enum';

export interface Rol {
  id_rol: number;
  codigo: Role | string;
  nombre: string;
  descripcion: string | null;
  activo: boolean;
  fecha_creacion: string;
  permisos: string[];
}
