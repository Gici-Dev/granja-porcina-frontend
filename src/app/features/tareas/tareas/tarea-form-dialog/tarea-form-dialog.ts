import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatNativeDateModule } from '@angular/material/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';

import {
  CATEGORIA_TAREA_OPTIONS, CategoriaTarea,
  PRIORIDAD_OPTIONS, Prioridad, Tarea, TareaInput,
} from '../../../../shared/models/tarea.model';
import { TareaService } from '../../services/tarea.service';

export interface TareaFormDialogData {
  mode: 'create' | 'edit';
  tarea?: Tarea;
}

@Component({
  selector: 'app-tarea-form-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule,
    MatSelectModule, MatCheckboxModule, MatButtonModule, MatProgressSpinnerModule,
    MatDatepickerModule, MatNativeDateModule,
  ],
  templateUrl: './tarea-form-dialog.html',
  styleUrl: './tarea-form-dialog.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TareaFormDialog {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(TareaService);
  private readonly dialogRef = inject(MatDialogRef<TareaFormDialog, Tarea>);
  protected readonly data = inject<TareaFormDialogData>(MAT_DIALOG_DATA);

  readonly saving = signal<boolean>(false);
  readonly serverError = signal<string>('');
  readonly esEditar = this.data.mode === 'edit';

  readonly prioridadOpciones = PRIORIDAD_OPTIONS;
  readonly categoriaOpciones = CATEGORIA_TAREA_OPTIONS;

  readonly form = this.fb.nonNullable.group({
    titulo: [this.data.tarea?.titulo ?? '', [Validators.required, Validators.maxLength(150)]],
    descripcion: [this.data.tarea?.descripcion ?? ''],
    prioridad: [this.data.tarea?.prioridad ?? Prioridad.Media, [Validators.required]],
    categoria: [this.data.tarea?.categoria ?? CategoriaTarea.Otro, [Validators.required]],
    fecha_vencimiento: [
      this.data.tarea?.fecha_vencimiento ? new Date(this.data.tarea.fecha_vencimiento) : new Date(),
      [Validators.required],
    ],
    hora_vencimiento: ['09:00', [Validators.required]],
    requiere_evidencia: [this.data.tarea?.requiere_evidencia ?? false],
    observaciones: [this.data.tarea?.observaciones ?? ''],
  });

  private combinar(fecha: Date, hora: string): string {
    const [h, m] = hora.split(':').map(Number);
    const d = new Date(fecha);
    d.setHours(h, m, 0, 0);
    return d.toISOString();
  }

  guardar(): void {
    if (this.form.invalid || this.saving()) return;
    this.saving.set(true);
    this.serverError.set('');

    const v = this.form.getRawValue();
    const payload: TareaInput = {
      titulo: v.titulo.trim(),
      descripcion: v.descripcion?.trim() || null,
      prioridad: v.prioridad,
      categoria: v.categoria,
      fecha_vencimiento: this.combinar(v.fecha_vencimiento, v.hora_vencimiento),
      requiere_evidencia: v.requiere_evidencia,
      observaciones: v.observaciones?.trim() || null,
    };

    const obs = this.esEditar && this.data.tarea
      ? this.service.update(this.data.tarea.id_tarea, payload)
      : this.service.create(payload);

    obs.subscribe({
      next: (t) => { this.saving.set(false); this.dialogRef.close(t); },
      error: (err) => {
        this.saving.set(false);
        const e = err?.error;
        if (typeof e === 'object' && e !== null) {
          const first = Object.values(e)[0];
          this.serverError.set(Array.isArray(first) ? String(first[0]) : String(first));
        } else { this.serverError.set('No se pudo guardar la tarea'); }
      },
    });
  }
}
