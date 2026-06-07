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
import { MatTooltipModule } from '@angular/material/tooltip';
import { combineLatest, startWith } from 'rxjs';

import { PesajeLote } from '../../../../shared/models/pesaje-lote.model';
import { Lote } from '../../../../shared/models/lote.model';
import { TIPO_PESAJE_LOTE_LABEL, TIPO_PESAJE_LOTE_OPTIONS, TipoPesajeLote } from '../../../../shared/models/tipo-pesaje-lote.enum';
import { ConfirmDialog, ConfirmDialogData } from '../../../../shared/components/confirm-dialog/confirm-dialog';
import { LoteService } from '../../services/lote.service';
import { PesajeLoteService } from '../../services/pesaje-lote.service';
import { PesajeFormDialog } from '../pesaje-form-dialog/pesaje-form-dialog';

@Component({
  selector: 'app-pesajes-list',
  standalone: true,
  imports: [
    DatePipe, ReactiveFormsModule, MatTableModule, MatButtonModule, MatIconModule,
    MatFormFieldModule, MatSelectModule, MatProgressSpinnerModule,
    MatDialogModule, MatTooltipModule,
  ],
  templateUrl: './pesajes-list.html',
  styleUrl: './pesajes-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PesajesList {
  private readonly service = inject(PesajeLoteService);
  private readonly loteService = inject(LoteService);
  private readonly dialog = inject(MatDialog);
  private readonly snack = inject(MatSnackBar);

  readonly items = signal<PesajeLote[]>([]);
  readonly lotes = signal<Lote[]>([]);
  readonly loteMap = signal<Map<number, string>>(new Map());
  readonly loading = signal<boolean>(false);

  readonly loteCtrl = new FormControl<number | ''>('', { nonNullable: true });
  readonly tipoCtrl = new FormControl<TipoPesajeLote | ''>('', { nonNullable: true });

  readonly columns = ['fecha', 'lote', 'tipo', 'n_animales', 'peso_total', 'peso_promedio', 'cv', 'gmd'];
  readonly tipoOpciones = TIPO_PESAJE_LOTE_OPTIONS;

  constructor() {
    this.loteService.list({ ordering: '-fecha_ingreso' }).subscribe({
      next: (data) => {
        this.lotes.set(data);
        const m = new Map<number, string>();
        for (const l of data) m.set(l.id_lote, l.codigo);
        this.loteMap.set(m);
      },
    });

    combineLatest([
      this.loteCtrl.valueChanges.pipe(startWith('' as number | '')),
      this.tipoCtrl.valueChanges.pipe(startWith('' as TipoPesajeLote | '')),
    ]).subscribe(([lote, tipo]) => {
      this.cargar({ lote: lote || undefined, tipo: tipo || undefined });
    });
  }

  loteCodigo(p: PesajeLote): string { return this.loteMap().get(p.lote) ?? `#${p.lote}`; }
  tipoLabel(p: PesajeLote): string { return TIPO_PESAJE_LOTE_LABEL[p.tipo] ?? p.tipo; }

  tipoColor(p: PesajeLote): string {
    switch (p.tipo) {
      case TipoPesajeLote.Entrada: return 'bg-blue-100 text-blue-800';
      case TipoPesajeLote.Muestreo: return 'bg-purple-100 text-purple-800';
      case TipoPesajeLote.Salida: return 'bg-amber-100 text-amber-800';
      case TipoPesajeLote.Venta: return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-700';
    }
  }

  cargar(filters: { lote?: number; tipo?: TipoPesajeLote }): void {
    this.loading.set(true);
    this.service.list(filters).subscribe({
      next: (data) => { this.items.set(data); this.loading.set(false); },
      error: () => { this.loading.set(false); this.snack.open('Error al cargar pesajes', 'Cerrar', { duration: 3000 }); },
    });
  }

  private recargar(): void {
    this.cargar({
      lote: this.loteCtrl.value || undefined,
      tipo: this.tipoCtrl.value || undefined,
    });
  }

  abrirCrear(): void {
    const ref = this.dialog.open<PesajeFormDialog, void, PesajeLote>(
      PesajeFormDialog, { width: '720px' },
    );
    ref.afterClosed().subscribe((r) => {
      if (r) { this.snack.open(`Pesaje registrado · GMD: ${r.gmd_calculada_g ?? '—'} g/día`, 'Cerrar', { duration: 3500 }); this.recargar(); }
    });
  }

  confirmarEliminar(p: PesajeLote): void {
    const data: ConfirmDialogData = {
      title: 'Eliminar pesaje',
      message: '¿Eliminar este pesaje? Si es un pesaje histórico afecta los cálculos del lote.',
      confirmText: 'Eliminar', variant: 'danger',
    };
    const ref = this.dialog.open<ConfirmDialog, ConfirmDialogData, boolean>(ConfirmDialog, { width: '420px', data });
    ref.afterClosed().subscribe((ok) => {
      if (ok) {
        this.service.delete(p.id_pesaje).subscribe({
          next: () => { this.snack.open('Pesaje eliminado', 'Cerrar', { duration: 2500 }); this.recargar(); },
          error: () => this.snack.open('No se pudo eliminar', 'Cerrar', { duration: 3000 }),
        });
      }
    });
  }
}
