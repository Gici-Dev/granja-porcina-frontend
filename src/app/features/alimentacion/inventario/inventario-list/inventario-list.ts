import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';

import { TipoAlimento } from '../../../../shared/models/tipo-alimento.model';
import { TipoAlimentoService } from '../../services/tipo-alimento.service';
import { InventarioService } from '../../services/inventario.service';

interface InventarioRow {
  id_tipo_alimento: number;
  codigo: string;
  nombre: string;
  stock_actual_kg: string;
  stock_minimo_kg: string;
  costo_promedio_kg: string;
  fecha_ultimo_movimiento: string | null;
}

@Component({
  selector: 'app-inventario-list',
  standalone: true,
  imports: [DatePipe, MatTableModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  templateUrl: './inventario-list.html',
  styleUrl: './inventario-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InventarioList {
  private readonly tipoService = inject(TipoAlimentoService);
  private readonly invService = inject(InventarioService);
  private readonly snack = inject(MatSnackBar);

  readonly items = signal<InventarioRow[]>([]);
  readonly loading = signal<boolean>(false);
  readonly columns = ['codigo', 'nombre', 'stock_actual', 'stock_minimo', 'costo_promedio', 'ultimo_movimiento', 'estado'];

  readonly stockBajoCount = computed(() =>
    this.items().filter((i) => Number(i.stock_actual_kg) < Number(i.stock_minimo_kg)).length,
  );

  readonly valorTotalCRC = computed(() =>
    this.items().reduce((acc, i) => acc + Number(i.stock_actual_kg) * Number(i.costo_promedio_kg), 0),
  );

  constructor() {
    this.cargar();
  }

  cargar(): void {
    this.loading.set(true);
    forkJoin({
      tipos: this.tipoService.list(undefined, 'codigo'),
      inv: this.invService.list(),
    }).subscribe({
      next: ({ tipos, inv }) => {
        const invByTipo = new Map<number, { stock: string; costo: string; fecha: string | null }>();
        for (const i of inv as unknown as Array<{ tipo_alimento: number; stock_actual_kg: string; costo_promedio_kg: string; fecha_ultimo_movimiento: string | null }>) {
          invByTipo.set(i.tipo_alimento, {
            stock: i.stock_actual_kg,
            costo: i.costo_promedio_kg,
            fecha: i.fecha_ultimo_movimiento,
          });
        }
        const rows: InventarioRow[] = tipos.map((t: TipoAlimento) => {
          const inv = invByTipo.get(t.id_tipo_alimento);
          return {
            id_tipo_alimento: t.id_tipo_alimento,
            codigo: t.codigo,
            nombre: t.nombre,
            stock_actual_kg: inv?.stock ?? t.stock_actual_kg ?? '0',
            stock_minimo_kg: t.stock_minimo_kg,
            costo_promedio_kg: inv?.costo ?? '0',
            fecha_ultimo_movimiento: inv?.fecha ?? null,
          };
        });
        this.items.set(rows);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.snack.open('Error al cargar inventario', 'Cerrar', { duration: 3000 });
      },
    });
  }

  estaBajoMinimo(item: InventarioRow): boolean {
    return Number(item.stock_actual_kg) < Number(item.stock_minimo_kg);
  }

  formatoCRC(value: number): string {
    return new Intl.NumberFormat('es-CR', { style: 'currency', currency: 'CRC', maximumFractionDigits: 0 }).format(value);
  }
}
