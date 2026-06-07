export interface Raza {
  id_raza: number;
  codigo: string;
  nombre: string;
  descripcion: string | null;
}

export type RazaInput = Omit<Raza, 'id_raza'>;
