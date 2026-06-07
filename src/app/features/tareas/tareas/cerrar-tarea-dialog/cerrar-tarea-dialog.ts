import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { CierreTareaInput, Tarea } from '../../../../shared/models/tarea.model';
import { TareaService } from '../../services/tarea.service';

export interface CerrarTareaDialogData { tarea: Tarea; }

@Component({
  selector: 'app-cerrar-tarea-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule,
    MatButtonModule, MatIconModule, MatProgressSpinnerModule,
  ],
  templateUrl: './cerrar-tarea-dialog.html',
  styleUrl: './cerrar-tarea-dialog.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CerrarTareaDialog {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(TareaService);
  private readonly dialogRef = inject(MatDialogRef<CerrarTareaDialog, Tarea>);
  protected readonly data = inject<CerrarTareaDialogData>(MAT_DIALOG_DATA);

  readonly saving = signal<boolean>(false);
  readonly serverError = signal<string>('');

  private horaActual(): string {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  }

  readonly form = this.fb.nonNullable.group({
    hora_ejecucion: [this.horaActual(), [Validators.required]],
    foto_evidencia_url: ['', this.data.tarea.requiere_evidencia ? [Validators.required] : []],
    observaciones: [''],
  });

  guardar(): void {
    if (this.form.invalid || this.saving()) return;
    this.saving.set(true);
    this.serverError.set('');

    const v = this.form.getRawValue();
    const payload: CierreTareaInput = {
      hora_ejecucion: v.hora_ejecucion.length === 5 ? `${v.hora_ejecucion}:00` : v.hora_ejecucion,
      observaciones: v.observaciones?.trim() || null,
      foto_evidencia_url: v.foto_evidencia_url?.trim() || null,
    };

    this.service.cerrar(this.data.tarea.id_tarea, payload).subscribe({
      next: (t) => { this.saving.set(false); this.dialogRef.close(t); },
      error: (err) => {
        this.saving.set(false);
        const e = err?.error;
        if (typeof e === 'object' && e !== null) {
          const first = Object.values(e)[0];
          this.serverError.set(Array.isArray(first) ? String(first[0]) : String(first));
        } else { this.serverError.set('No se pudo cerrar la tarea'); }
      },
    });
  }
}
