import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';

import { ChecklistSanitario } from '../../../../shared/models/sanidad.models';
import { ESTADO_BEBEDEROS_LABEL, ESTADO_HECES_LABEL, INDICE_TOS_LABEL, TURNO_CHECKLIST_LABEL } from '../../../../shared/models/sanidad-enums';
import { LoteService } from '../../../lotes/services/lote.service';
import { ChecklistService } from '../../services/checklist.service';
import { ChecklistFormDialog } from '../checklist-form-dialog/checklist-form-dialog';

@Component({
  selector: 'app-checklist-list',
  standalone: true,
  imports: [
    DatePipe, MatTableModule, MatButtonModule, MatIconModule,
    MatProgressSpinnerModule, MatDialogModule,
  ],
  templateUrl: './checklist-list.html',
  styleUrl: './checklist-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChecklistList {
  private readonly service = inject(ChecklistService);
  private readonly loteService = inject(LoteService);
  private readonly dialog = inject(MatDialog);
  private readonly snack = inject(MatSnackBar);

  readonly items = signal<ChecklistSanitario[]>([]);
  readonly loteMap = signal<Map<number, string>>(new Map());
  readonly loading = signal<boolean>(false);
  readonly columns = ['fecha', 'turno', 'lote', 'heces', 'bebederos', 'tos', 'temp'];

  constructor() {
    this.loteService.list({ ordering: '-fecha_ingreso' }).subscribe({
      next: (lotes) => {
        const m = new Map<number, string>();
        for (const l of lotes) m.set(l.id_lote, l.codigo);
        this.loteMap.set(m);
      },
    });
    this.cargar();
  }

  loteCodigo(c: ChecklistSanitario): string { return this.loteMap().get(c.lote) ?? `#${c.lote}`; }
  turnoLabel(c: ChecklistSanitario): string { return TURNO_CHECKLIST_LABEL[c.turno]; }
  hecesLabel(c: ChecklistSanitario): string { return ESTADO_HECES_LABEL[c.estado_heces]; }
  bebederosLabel(c: ChecklistSanitario): string { return ESTADO_BEBEDEROS_LABEL[c.estado_bebederos]; }
  tosLabel(c: ChecklistSanitario): string { return c.indice_tos ? INDICE_TOS_LABEL[c.indice_tos] : '—'; }

  hecesColor(c: ChecklistSanitario): string {
    if (c.estado_heces === 'NORMAL') return 'bg-green-100 text-green-800';
    if (c.estado_heces === 'ALERTA') return 'bg-amber-100 text-amber-800';
    return 'bg-red-100 text-red-800';
  }

  cargar(): void {
    this.loading.set(true);
    this.service.list().subscribe({
      next: (data) => { this.items.set(data); this.loading.set(false); },
      error: () => { this.loading.set(false); this.snack.open('Error al cargar checklists', 'Cerrar', { duration: 3000 }); },
    });
  }

  abrirCrear(): void {
    const ref = this.dialog.open<ChecklistFormDialog, void, ChecklistSanitario>(ChecklistFormDialog, { width: '720px' });
    ref.afterClosed().subscribe((r) => {
      if (r) { this.snack.open('Checklist registrado', 'Cerrar', { duration: 2500 }); this.cargar(); }
    });
  }
}
