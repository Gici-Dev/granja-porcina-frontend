export interface AuditLog {
  id_log: number;
  usuario: number | null;
  usuario_correo: string | null;
  accion: string;
  modulo: string;
  entidad: string;
  id_entidad: number | null;
  datos_antes: Record<string, unknown> | null;
  datos_despues: Record<string, unknown> | null;
  ip_origen: string | null;
  user_agent: string | null;
  fecha: string;
}
