import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';

import { DespachoAlimento } from '../../../../shared/models/despacho-alimento.model';
import { TURNO_LABEL } from '../../../../shared/models/turno.enum';
import { DespachoAlimentoService } from '../../services/despacho-alimento.service';
import { DespachoFormDialog } from '../despacho-form-dialog/despacho-form-dialog';

@Component({
  selector: 'app-despachos-list',
  standalone: true,
  imports: [
    DatePipe, MatTableModule, MatButtonModule, MatIconModule,
    MatProgressSpinnerModule, MatDialogModule,
  ],
  templateUrl: './despachos-list.html',
  styleUrl: './despachos-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DespachosList {
  private readonly service = inject(DespachoAlimentoService);
  private readonly dialog = inject(MatDialog);
  private readonly snack = inject(MatSnackBar);

  readonly items = signal<DespachoAlimento[]>([]);
  readonly loading = signal<boolean>(false);
  readonly columns = ['fecha', 'turno', 'lote', 'tipo', 'cantidad', 'costo_total', 'hora'];

  constructor() { this.cargar(); }

  turnoLabel(d: DespachoAlimento): string { return TURNO_LABEL[d.turno] ?? d.turno; }

  formatoCRC(value: string | null): string {
    if (!value) return '—';
    return new Intl.NumberFormat('es-CR', { style: 'currency', currency: 'CRC', maximumFractionDigits: 2 }).format(Number(value));
  }

  cargar(): void {
    this.loading.set(true);
    this.service.list().subscribe({
      next: (data) => { this.items.set(data); this.loading.set(false); },
      error: () => { this.loading.set(false); this.snack.open('Error al cargar despachos', 'Cerrar', { duration: 3000 }); },
    });
  }

  abrirCrear(): void {
    const ref = this.dialog.open<DespachoFormDialog, void, DespachoAlimento>(DespachoFormDialog, { width: '720px' });
    ref.afterClosed().subscribe((r) => {
      if (r) { this.snack.open('Despacho registrado — inventario descontado', 'Cerrar', { duration: 2500 }); this.cargar(); }
    });
  }
}
