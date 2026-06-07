export interface Parto {
  id_parto: number;
  ciclo: number;
  cerda: number;
  fecha_inicio: string;
  fecha_fin: string | null;
  duracion_minutos: number | null;
  lechones_nacidos_vivos: number;
  nacidos_muertos: number;
  momias: number;
  peso_promedio_nacer_g: string | null;
  placentas_completas: boolean | null;
  temperatura_postparto_c: string | null;
  distocia: boolean;
  requirio_asistencia: boolean;
  intervalo_max_min: number | null;
  alerta_mma: boolean;
  observaciones: string | null;
  usuario_registro: number | null;
  fecha_registro: string;
}

export interface PartoInput {
  ciclo: number;
  fecha_inicio: string;
  fecha_fin?: string | null;
  lechones_nacidos_vivos: number;
  nacidos_muertos: number;
  momias: number;
  peso_promedio_nacer_g?: string | null;
  placentas_completas?: boolean | null;
  temperatura_postparto_c?: string | null;
  distocia: boolean;
  requirio_asistencia: boolean;
  intervalo_max_min?: number | null;
  observaciones?: string | null;
}
