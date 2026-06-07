import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';

import {
  EVENTO_DISPARADOR_LABEL, EVENTO_DISPARADOR_OPTIONS, EventoDisparador,
  PlantillaWorkflow, PlantillaWorkflowInput,
} from '../../../../shared/models/tarea.model';
import { ConfirmDialog, ConfirmDialogData } from '../../../../shared/components/confirm-dialog/confirm-dialog';
import { TareaService } from '../../services/tarea.service';

@Component({
  selector: 'app-workflow-form-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule,
    MatSelectModule, MatCheckboxModule, MatButtonModule, MatProgressSpinnerModule,
  ],
  template: `
    <h2 mat-dialog-title class="text-[#2E7D32]">
      {{ esEditar ? 'Editar workflow' : 'Nuevo workflow' }}
    </h2>
    <form [formGroup]="form" (ngSubmit)="guardar()">
      <mat-dialog-content class="space-y-4">
        <mat-form-field appearance="outline" class="w-full">
          <mat-label>Código</mat-label>
          <input matInput formControlName="codigo" maxlength="40" required placeholder="WF_PARTO" />
        </mat-form-field>
        <mat-form-field appearance="outline" class="w-full">
          <mat-label>Evento disparador</mat-label>
          <mat-select formControlName="evento_disparador" required>
            @for (op of eventoOpciones; track op.value) {
              <mat-option [value]="op.value">{{ op.label }}</mat-option>
            }
          </mat-select>
        </mat-form-field>
        <mat-form-field appearance="outline" class="w-full">
          <mat-label>Descripción</mat-label>
          <textarea matInput formControlName="descripcion" rows="2"></textarea>
        </mat-form-field>
        <mat-checkbox formControlName="activa">Activo</mat-checkbox>
        @if (serverError()) {
          <div class="bg-red-50 border border-red-200 rounded p-3 text-sm text-red-800">{{ serverError() }}</div>
        }
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button type="button" [mat-dialog-close]="null">Cancelar</button>
        <button mat-flat-button type="submit"
                style="background-color: #2E7D32; color: white;"
                [disabled]="form.invalid || saving()">
          @if (saving()) { <mat-spinner diameter="18"></mat-spinner> } @else {
            {{ esEditar ? 'Guardar' : 'Crear workflow' }}
          }
        </button>
      </mat-dialog-actions>
    </form>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkflowFormDialog {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(TareaService);
  private readonly dialogRef = inject(MatDialogRef<WorkflowFormDialog, PlantillaWorkflow>);
  protected readonly data = inject<{ workflow?: PlantillaWorkflow }>(MAT_DIALOG_DATA);

  readonly saving = signal<boolean>(false);
  readonly serverError = signal<string>('');
  readonly esEditar = !!this.data.workflow;
  readonly eventoOpciones = EVENTO_DISPARADOR_OPTIONS;

  readonly form = this.fb.nonNullable.group({
    codigo: [this.data.workflow?.codigo ?? '', [Validators.required, Validators.maxLength(40)]],
    evento_disparador: [this.data.workflow?.evento_disparador ?? EventoDisparador.Parto, [Validators.required]],
    descripcion: [this.data.workflow?.descripcion ?? ''],
    activa: [this.data.workflow?.activa ?? true],
  });

  guardar(): void {
    if (this.form.invalid || this.saving()) return;
    this.saving.set(true);
    const v = this.form.getRawValue();
    const payload: PlantillaWorkflowInput = {
      codigo: v.codigo.trim().toUpperCase(),
      evento_disparador: v.evento_disparador,
      descripcion: v.descripcion?.trim() || null,
      activa: v.activa,
    };
    const obs = this.esEditar && this.data.workflow
      ? this.service.updateWorkflow(this.data.workflow.id_plantilla, payload)
      : this.service.createWorkflow(payload);
    obs.subscribe({
      next: (r) => { this.saving.set(false); this.dialogRef.close(r); },
      error: (err) => {
        this.saving.set(false);
        this.serverError.set(err?.error?.detail ?? 'No se pudo guardar');
      },
    });
  }
}

@Component({
  selector: 'app-workflows-list',
  standalone: true,
  imports: [
    MatTableModule, MatButtonModule, MatIconModule,
    MatProgressSpinnerModule, MatDialogModule, MatTooltipModule,
  ],
  templateUrl: './workflows-list.html',
  styleUrl: './workflows-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WorkflowsList {
  private readonly service = inject(TareaService);
  private readonly dialog = inject(MatDialog);
  private readonly snack = inject(MatSnackBar);

  readonly items = signal<PlantillaWorkflow[]>([]);
  readonly loading = signal<boolean>(false);
  readonly columns = ['codigo', 'evento', 'descripcion', 'estado', 'acciones'];

  constructor() { this.cargar(); }

  eventoLabel(p: PlantillaWorkflow): string { return EVENTO_DISPARADOR_LABEL[p.evento_disparador]; }

  cargar(): void {
    this.loading.set(true);
    this.service.listWorkflows().subscribe({
      next: (data) => { this.items.set(data); this.loading.set(false); },
      error: () => { this.loading.set(false); this.snack.open('Error al cargar workflows', 'Cerrar', { duration: 3000 }); },
    });
  }

  abrirCrear(): void {
    const ref = this.dialog.open<WorkflowFormDialog, { workflow?: PlantillaWorkflow }, PlantillaWorkflow>(
      WorkflowFormDialog, { width: '560px', data: {} },
    );
    ref.afterClosed().subscribe((r) => { if (r) { this.snack.open('Workflow creado', 'Cerrar', { duration: 2500 }); this.cargar(); } });
  }

  abrirEditar(w: PlantillaWorkflow): void {
    const ref = this.dialog.open<WorkflowFormDialog, { workflow?: PlantillaWorkflow }, PlantillaWorkflow>(
      WorkflowFormDialog, { width: '560px', data: { workflow: w } },
    );
    ref.afterClosed().subscribe((r) => { if (r) { this.snack.open('Workflow actualizado', 'Cerrar', { duration: 2500 }); this.cargar(); } });
  }

  confirmarEliminar(w: PlantillaWorkflow): void {
    const data: ConfirmDialogData = {
      title: 'Eliminar workflow',
      message: `¿Eliminar "${w.codigo}"?`,
      confirmText: 'Eliminar', variant: 'danger',
    };
    const ref = this.dialog.open<ConfirmDialog, ConfirmDialogData, boolean>(ConfirmDialog, { width: '420px', data });
    ref.afterClosed().subscribe((ok) => {
      if (ok) {
        this.service.deleteWorkflow(w.id_plantilla).subscribe({
          next: () => { this.snack.open('Workflow eliminado', 'Cerrar', { duration: 2500 }); this.cargar(); },
          error: (err) => this.snack.open(err?.error?.detail ?? 'No se pudo eliminar', 'Cerrar', { duration: 4000 }),
        });
      }
    });
  }
}
