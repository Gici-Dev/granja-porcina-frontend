import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { startWith } from 'rxjs';

import { MovimientoLote } from '../../../../shared/models/movimiento-lote.model';
import { Lote } from '../../../../shared/models/lote.model';
import { LoteService } from '../../services/lote.service';
import { MovimientoLoteService } from '../../services/movimiento-lote.service';
import { MovimientoFormDialog } from '../movimiento-form-dialog/movimiento-form-dialog';

@Component({
  selector: 'app-movimientos-list',
  standalone: true,
  imports: [
    DatePipe, ReactiveFormsModule, MatTableModule, MatButtonModule, MatIconModule,
    MatFormFieldModule, MatSelectModule, MatProgressSpinnerModule, MatDialogModule,
  ],
  templateUrl: './movimientos-list.html',
  styleUrl: './movimientos-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MovimientosList {
  private readonly service = inject(MovimientoLoteService);
  private readonly loteService = inject(LoteService);
  private readonly dialog = inject(MatDialog);
  private readonly snack = inject(MatSnackBar);

  readonly items = signal<MovimientoLote[]>([]);
  readonly lotes = signal<Lote[]>([]);
  readonly loteMap = signal<Map<number, string>>(new Map());
  readonly loading = signal<boolean>(false);

  readonly loteCtrl = new FormControl<number | ''>('', { nonNullable: true });
  readonly columns = ['fecha', 'lote', 'corral_origen', 'corral_destino', 'n_animales', 'motivo'];

  constructor() {
    this.loteService.list({ ordering: '-fecha_ingreso' }).subscribe({
      next: (data) => {
        this.lotes.set(data);
        const m = new Map<number, string>();
        for (const l of data) m.set(l.id_lote, l.codigo);
        this.loteMap.set(m);
      },
    });

    this.loteCtrl.valueChanges.pipe(startWith('' as number | '')).subscribe((lote) => {
      this.cargar(lote || undefined);
    });
  }

  loteCodigo(m: MovimientoLote): string { return this.loteMap().get(m.lote) ?? `#${m.lote}`; }

  cargar(loteId?: number): void {
    this.loading.set(true);
    this.service.list(loteId).subscribe({
      next: (data) => { this.items.set(data); this.loading.set(false); },
      error: () => { this.loading.set(false); this.snack.open('Error al cargar movimientos', 'Cerrar', { duration: 3000 }); },
    });
  }

  abrirCrear(): void {
    const ref = this.dialog.open<MovimientoFormDialog, void, MovimientoLote>(MovimientoFormDialog, { width: '640px' });
    ref.afterClosed().subscribe((r) => {
      if (r) {
        this.snack.open(`Movimiento registrado · ${r.n_animales} animal(es) al corral ${r.corral_destino}`, 'Cerrar', { duration: 3000 });
        this.cargar(this.loteCtrl.value || undefined);
      }
    });
  }
}
