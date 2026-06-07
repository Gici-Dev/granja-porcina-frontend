import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { forkJoin } from 'rxjs';

import { Lote } from '../../../../shared/models/lote.model';
import { CandadoLote } from '../../../../shared/models/sanidad.models';
import { LoteService } from '../../../lotes/services/lote.service';
import { CalendarioSanitarioService } from '../../services/calendario-sanitario.service';

interface CandadoFila {
  lote: Lote;
  candado: CandadoLote;
}

@Component({
  selector: 'app-candados-list',
  standalone: true,
  imports: [DatePipe, MatTableModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  templateUrl: './candados-list.html',
  styleUrl: './candados-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CandadosList {
  private readonly service = inject(CalendarioSanitarioService);
  private readonly loteService = inject(LoteService);
  private readonly snack = inject(MatSnackBar);

  readonly items = signal<CandadoFila[]>([]);
  readonly loading = signal<boolean>(false);
  readonly refrescando = signal<boolean>(false);
  readonly columns = ['codigo', 'tipo', 'estado_lote', 'candado', 'fin_retiro', 'dias_rest', 'tratamientos'];

  constructor() { this.cargar(); }

  cargar(): void {
    this.loading.set(true);
    this.loteService.list({ ordering: '-fecha_ingreso' }).subscribe({
      next: (lotes) => {
        if (lotes.length === 0) { this.items.set([]); this.loading.set(false); return; }
        const requests = lotes.map((l) => this.service.candadoLote(l.id_lote));
        forkJoin(requests).subscribe({
          next: (candados) => {
            const filas: CandadoFila[] = lotes.map((l, i) => ({ lote: l, candado: candados[i] }));
            this.items.set(filas);
            this.loading.set(false);
          },
          error: () => this.loading.set(false),
        });
      },
      error: () => this.loading.set(false),
    });
  }

  refrescar(): void {
    this.refrescando.set(true);
    this.service.refrescarCandados().subscribe({
      next: () => {
        this.refrescando.set(false);
        this.snack.open('Candados refrescados — los lotes con retiro vencido fueron liberados', 'Cerrar', { duration: 3500 });
        this.cargar();
      },
      error: () => {
        this.refrescando.set(false);
        this.snack.open('Error al refrescar candados', 'Cerrar', { duration: 3000 });
      },
    });
  }
}
