import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';

import { CondicionCorporal } from '../../../../shared/models/condicion-corporal.model';
import { ConfirmDialog, ConfirmDialogData } from '../../../../shared/components/confirm-dialog/confirm-dialog';
import { CondicionCorporalService } from '../../services/condicion-corporal.service';
import { CerdaService } from '../../services/cerda.service';
import { CcFormDialog } from '../cc-form-dialog/cc-form-dialog';

@Component({
  selector: 'app-cc-list',
  standalone: true,
  imports: [
    DatePipe, MatTableModule, MatButtonModule, MatIconModule,
    MatProgressSpinnerModule, MatDialogModule, MatTooltipModule,
  ],
  templateUrl: './cc-list.html',
  styleUrl: './cc-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CcList {
  private readonly service = inject(CondicionCorporalService);
  private readonly cerdaService = inject(CerdaService);
  private readonly dialog = inject(MatDialog);
  private readonly snack = inject(MatSnackBar);

  readonly items = signal<CondicionCorporal[]>([]);
  readonly loading = signal<boolean>(false);
  readonly cerdaMap = signal<Map<number, string>>(new Map());
  readonly columns = ['cerda', 'fecha', 'calificacion', 'dia_gestacion', 'racion_sugerida', 'racion_aplicada', 'acciones'];

  constructor() {
    this.cerdaService.list({ ordering: 'chapeta' }).subscribe({
      next: (data) => {
        const m = new Map<number, string>();
        for (const c of data) m.set(c.id_cerda, c.chapeta);
        this.cerdaMap.set(m);
      },
    });
    this.cargar();
  }

  cerdaChapeta(c: CondicionCorporal): string { return this.cerdaMap().get(c.cerda) ?? `#${c.cerda}`; }

  colorCalificacion(cc: CondicionCorporal): string {
    if (cc.calificacion <= 2) return 'bg-red-100 text-red-800';
    if (cc.calificacion === 3) return 'bg-green-100 text-green-800';
    return 'bg-amber-100 text-amber-800';
  }

  cargar(): void {
    this.loading.set(true);
    this.service.list().subscribe({
      next: (data) => { this.items.set(data); this.loading.set(false); },
      error: () => { this.loading.set(false); this.snack.open('Error al cargar', 'Cerrar', { duration: 3000 }); },
    });
  }

  abrirCrear(): void {
    const ref = this.dialog.open<CcFormDialog, void, CondicionCorporal>(CcFormDialog, { width: '680px' });
    ref.afterClosed().subscribe((r) => {
      if (r) { this.snack.open(`CC ${r.calificacion} registrada`, 'Cerrar', { duration: 2500 }); this.cargar(); }
    });
  }

  confirmarEliminar(c: CondicionCorporal): void {
    const data: ConfirmDialogData = {
      title: 'Eliminar registro CC',
      message: '¿Eliminar este registro de condición corporal?',
      confirmText: 'Eliminar', variant: 'danger',
    };
    const ref = this.dialog.open<ConfirmDialog, ConfirmDialogData, boolean>(ConfirmDialog, { width: '420px', data });
    ref.afterClosed().subscribe((ok) => {
      if (ok) {
        this.service.delete(c.id_cc).subscribe({
          next: () => { this.snack.open('Eliminado', 'Cerrar', { duration: 2500 }); this.cargar(); },
          error: () => this.snack.open('Error al eliminar', 'Cerrar', { duration: 3000 }),
        });
      }
    });
  }
}
