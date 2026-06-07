export interface InventarioAlimento {
  id_tipo_alimento: number;
  codigo: string;
  nombre: string;
  stock_actual_kg: string;
  stock_minimo_kg: string;
  costo_promedio_kg: string;
  fecha_ultimo_movimiento: string | null;
  bajo_minimo: boolean;
}
