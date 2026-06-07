import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { combineLatest, startWith } from 'rxjs';

import {
  CATEGORIA_TAREA_LABEL, CATEGORIA_TAREA_OPTIONS, CategoriaTarea,
  ESTADO_TAREA_COLOR, ESTADO_TAREA_LABEL, ESTADO_TAREA_OPTIONS, EstadoTarea,
  PRIORIDAD_COLOR, PRIORIDAD_LABEL, PRIORIDAD_OPTIONS, Prioridad, Tarea,
} from '../../../../shared/models/tarea.model';
import { ConfirmDialog, ConfirmDialogData } from '../../../../shared/components/confirm-dialog/confirm-dialog';
import { TareaService } from '../../services/tarea.service';
import { TareaFormDialog, TareaFormDialogData } from '../tarea-form-dialog/tarea-form-dialog';
import { CerrarTareaDialog, CerrarTareaDialogData } from '../cerrar-tarea-dialog/cerrar-tarea-dialog';

@Component({
  selector: 'app-tareas-list',
  standalone: true,
  imports: [
    DatePipe, FormsModule, ReactiveFormsModule, MatTableModule, MatButtonModule, MatIconModule,
    MatFormFieldModule, MatSelectModule, MatCheckboxModule, MatProgressSpinnerModule,
    MatDialogModule, MatTooltipModule,
  ],
  templateUrl: './tareas-list.html',
  styleUrl: './tareas-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TareasList {
  private readonly service = inject(TareaService);
  private readonly dialog = inject(MatDialog);
  private readonly snack = inject(MatSnackBar);

  readonly items = signal<Tarea[]>([]);
  readonly loading = signal<boolean>(false);

  readonly estadoCtrl = new FormControl<EstadoTarea | ''>('', { nonNullable: true });
  readonly prioridadCtrl = new FormControl<Prioridad | ''>('', { nonNullable: true });
  readonly categoriaCtrl = new FormControl<CategoriaTarea | ''>('', { nonNullable: true });
  readonly soloMiasCtrl = new FormControl<boolean>(false, { nonNullable: true });

  readonly columns = ['titulo', 'categoria', 'prioridad', 'estado', 'vencimiento', 'responsable', 'evidencia', 'acciones'];
  readonly estadoOpciones = ESTADO_TAREA_OPTIONS;
  readonly prioridadOpciones = PRIORIDAD_OPTIONS;
  readonly categoriaOpciones = CATEGORIA_TAREA_OPTIONS;

  constructor() {
    combineLatest([
      this.estadoCtrl.valueChanges.pipe(startWith('' as EstadoTarea | '')),
      this.prioridadCtrl.valueChanges.pipe(startWith('' as Prioridad | '')),
      this.categoriaCtrl.valueChanges.pipe(startWith('' as CategoriaTarea | '')),
      this.soloMiasCtrl.valueChanges.pipe(startWith(false)),
    ]).subscribe(([estado, prioridad, categoria, soloMias]) => {
      this.cargar({
        estado: estado || undefined,
        prioridad: prioridad || undefined,
        categoria: categoria || undefined,
        solo_mias: soloMias || undefined,
      });
    });
  }

  prioridadLabel(t: Tarea): string { return PRIORIDAD_LABEL[t.prioridad]; }
  prioridadColor(t: Tarea): { bg: string; text: string } { return PRIORIDAD_COLOR[t.prioridad]; }
  estadoLabel(t: Tarea): string { return ESTADO_TAREA_LABEL[t.estado]; }
  estadoColor(t: Tarea): { bg: string; text: string } { return ESTADO_TAREA_COLOR[t.estado]; }
  categoriaLabel(t: Tarea): string { return CATEGORIA_TAREA_LABEL[t.categoria]; }

  cargar(filters: Parameters<TareaService['list']>[0]): void {
    this.loading.set(true);
    this.service.list(filters).subscribe({
      next: (data) => { this.items.set(data); this.loading.set(false); },
      error: () => { this.loading.set(false); this.snack.open('Error al cargar tareas', 'Cerrar', { duration: 3000 }); },
    });
  }

  private recargar(): void {
    this.cargar({
      estado: this.estadoCtrl.value || undefined,
      prioridad: this.prioridadCtrl.value || undefined,
      categoria: this.categoriaCtrl.value || undefined,
      solo_mias: this.soloMiasCtrl.value || undefined,
    });
  }

  abrirCrear(): void {
    const ref = this.dialog.open<TareaFormDialog, TareaFormDialogData, Tarea>(
      TareaFormDialog, { width: '720px', data: { mode: 'create' } },
    );
    ref.afterClosed().subscribe((r) => { if (r) { this.snack.open('Tarea creada', 'Cerrar', { duration: 2500 }); this.recargar(); } });
  }

  abrirEditar(t: Tarea): void {
    const ref = this.dialog.open<TareaFormDialog, TareaFormDialogData, Tarea>(
      TareaFormDialog, { width: '720px', data: { mode: 'edit', tarea: t } },
    );
    ref.afterClosed().subscribe((r) => { if (r) { this.snack.open('Tarea actualizada', 'Cerrar', { duration: 2500 }); this.recargar(); } });
  }

  abrirCerrar(t: Tarea): void {
    const ref = this.dialog.open<CerrarTareaDialog, CerrarTareaDialogData, Tarea>(
      CerrarTareaDialog, { width: '560px', data: { tarea: t } },
    );
    ref.afterClosed().subscribe((r) => { if (r) { this.snack.open('Tarea cerrada', 'Cerrar', { duration: 2500 }); this.recargar(); } });
  }

  confirmarEliminar(t: Tarea): void {
    const data: ConfirmDialogData = {
      title: 'Eliminar tarea',
      message: `¿Eliminar "${t.titulo}"? Se hará eliminación lógica.`,
      confirmText: 'Eliminar', variant: 'danger',
    };
    const ref = this.dialog.open<ConfirmDialog, ConfirmDialogData, boolean>(ConfirmDialog, { width: '420px', data });
    ref.afterClosed().subscribe((ok) => {
      if (ok) {
        this.service.delete(t.id_tarea).subscribe({
          next: () => { this.snack.open('Tarea eliminada', 'Cerrar', { duration: 2500 }); this.recargar(); },
          error: () => this.snack.open('No se pudo eliminar', 'Cerrar', { duration: 3000 }),
        });
      }
    });
  }

  esCerrable(t: Tarea): boolean {
    return t.estado !== EstadoTarea.Completada && t.estado !== EstadoTarea.Cancelada && t.estado !== EstadoTarea.Eliminada;
  }
}
