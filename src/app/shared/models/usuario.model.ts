import { Rol } from './rol.model';

export interface Usuario {
  id_usuario: number;
  nombre: string;
  apellidos: string;
  correo: string;
  telefono: string | null;
  foto_url: string | null;
  rol: Rol;
  activo: boolean;
  bloqueado_hasta: string | null;
  intentos_fallidos: number;
  ultimo_login: string | null;
  fecha_creacion: string;
  permisos: string[];
}

export interface AuthResponse {
  access: string;
  refresh: string;
  usuario: Usuario;
  aviso?: string;
}

export interface LoginRequest {
  correo: string;
  password: string;
}
