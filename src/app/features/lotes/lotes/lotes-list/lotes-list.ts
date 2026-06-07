import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input, OnChanges, SimpleChanges, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';
import { combineLatest, debounceTime, distinctUntilChanged, startWith } from 'rxjs';

import { Lote } from '../../../../shared/models/lote.model';
import { ESTADO_LOTE_COLOR, ESTADO_LOTE_LABEL, ESTADO_LOTE_OPTIONS, EstadoLote } from '../../../../shared/models/estado-lote.enum';
import { TIPO_LOTE_LABEL, TIPO_LOTE_OPTIONS, TipoLote } from '../../../../shared/models/tipo-lote.enum';
import { ConfirmDialog, ConfirmDialogData } from '../../../../shared/components/confirm-dialog/confirm-dialog';
import { LoteService } from '../../services/lote.service';
import { LoteFormDialog, LoteFormDialogData } from '../lote-form-dialog/lote-form-dialog';

@Component({
  selector: 'app-lotes-list',
  standalone: true,
  imports: [
    DatePipe, RouterLink, ReactiveFormsModule, MatTableModule, MatButtonModule, MatIconModule,
    MatFormFieldModule, MatInputModule, MatSelectModule,
    MatProgressSpinnerModule, MatDialogModule, MatTooltipModule,
  ],
  templateUrl: './lotes-list.html',
  styleUrl: './lotes-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LotesList implements OnChanges {
  private readonly service = inject(LoteService);
  private readonly dialog = inject(MatDialog);
  private readonly snack = inject(MatSnackBar);

  @Input() tipoForzado?: TipoLote;

  readonly items = signal<Lote[]>([]);
  readonly loading = signal<boolean>(false);

  readonly searchCtrl = new FormControl<string>('', { nonNullable: true });
  readonly tipoCtrl = new FormControl<TipoLote | ''>('', { nonNullable: true });
  readonly estadoCtrl = new FormControl<EstadoLote | ''>('', { nonNullable: true });

  readonly columns = ['codigo', 'tipo', 'estado', 'animales', 'peso_entrada', 'peso_actual', 'fecha_ingreso', 'candado', 'acciones'];
  readonly tipoOpciones = TIPO_LOTE_OPTIONS;
  readonly estadoOpciones = ESTADO_LOTE_OPTIONS;

  constructor() {
    combineLatest([
      this.searchCtrl.valueChanges.pipe(startWith(''), debounceTime(300), distinctUntilChanged()),
      this.tipoCtrl.valueChanges.pipe(startWith('' as TipoLote | '')),
      this.estadoCtrl.valueChanges.pipe(startWith('' as EstadoLote | '')),
    ]).pipe(debounceTime(50)).subscribe(([search, tipo, estado]) => {
      this.cargar({
        search: search || undefined,
        ordering: '-fecha_ingreso',
        tipo: (this.tipoForzado ?? tipo) || undefined,
        estado: estado || undefined,
      });
    });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['tipoForzado']) {
      this.tipoCtrl.setValue(this.tipoForzado ?? '');
    }
  }

  estadoLabel(l: Lote): string { return ESTADO_LOTE_LABEL[l.estado] ?? l.estado; }
  estadoColor(l: Lote): { bg: string; text: string } { return ESTADO_LOTE_COLOR[l.estado] ?? { bg: 'bg-gray-100', text: 'text-gray-700' }; }
  tipoLabel(l: Lote): string { return TIPO_LOTE_LABEL[l.tipo] ?? l.tipo; }

  cargar(filters: Parameters<LoteService['list']>[0]): void {
    this.loading.set(true);
    this.service.list(filters).subscribe({
      next: (data) => { this.items.set(data); this.loading.set(false); },
      error: () => { this.loading.set(false); this.snack.open('Error al cargar lotes', 'Cerrar', { duration: 3000 }); },
    });
  }

  private recargar(): void {
    this.cargar({
      search: this.searchCtrl.value || undefined,
      ordering: '-fecha_ingreso',
      tipo: (this.tipoForzado ?? this.tipoCtrl.value) || undefined,
      estado: this.estadoCtrl.value || undefined,
    });
  }

  abrirCrear(): void {
    const ref = this.dialog.open<LoteFormDialog, LoteFormDialogData, Lote>(
      LoteFormDialog, { width: '780px', data: { mode: 'create', tipoPreseleccionado: this.tipoForzado } },
    );
    ref.afterClosed().subscribe((r) => {
      if (r) { this.snack.open('Lote creado', 'Cerrar', { duration: 2500 }); this.recargar(); }
    });
  }

  abrirEditar(l: Lote): void {
    const ref = this.dialog.open<LoteFormDialog, LoteFormDialogData, Lote>(
      LoteFormDialog, { width: '780px', data: { mode: 'edit', lote: l } },
    );
    ref.afterClosed().subscribe((r) => {
      if (r) { this.snack.open('Lote actualizado', 'Cerrar', { duration: 2500 }); this.recargar(); }
    });
  }

  confirmarEliminar(l: Lote): void {
    const data: ConfirmDialogData = {
      title: 'Eliminar lote',
      message: `¿Seguro que querés eliminar el lote "${l.codigo}"? No se puede eliminar si tiene movimientos o ventas asociadas.`,
      confirmText: 'Eliminar', variant: 'danger',
    };
    const ref = this.dialog.open<ConfirmDialog, ConfirmDialogData, boolean>(ConfirmDialog, { width: '420px', data });
    ref.afterClosed().subscribe((ok) => { if (ok) this.eliminar(l); });
  }

  private eliminar(l: Lote): void {
    this.service.delete(l.id_lote).subscribe({
      next: () => { this.snack.open('Lote eliminado', 'Cerrar', { duration: 2500 }); this.recargar(); },
      error: (err) => {
        const msg = err?.error?.detail ?? 'No se pudo eliminar (revisar movimientos o ventas)';
        this.snack.open(msg, 'Cerrar', { duration: 4000 });
      },
    });
  }
}
