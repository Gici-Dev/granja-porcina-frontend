import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { Raza, RazaInput } from '../../../../shared/models/raza.model';
import { RazaService } from '../../services/raza.service';

export interface RazaFormDialogData {
  mode: 'create' | 'edit';
  raza?: Raza;
}

@Component({
  selector: 'app-raza-form-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './raza-form-dialog.html',
  styleUrl: './raza-form-dialog.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RazaFormDialog {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(RazaService);
  private readonly dialogRef = inject(MatDialogRef<RazaFormDialog, Raza>);
  protected readonly data = inject<RazaFormDialogData>(MAT_DIALOG_DATA);

  readonly saving = signal<boolean>(false);
  readonly serverError = signal<string>('');
  readonly esEditar = this.data.mode === 'edit';

  readonly form = this.fb.nonNullable.group({
    codigo: [
      this.data.raza?.codigo ?? '',
      [Validators.required, Validators.maxLength(20)],
    ],
    nombre: [
      this.data.raza?.nombre ?? '',
      [Validators.required, Validators.maxLength(80)],
    ],
    descripcion: [this.data.raza?.descripcion ?? ''],
  });

  guardar(): void {
    if (this.form.invalid || this.saving()) return;
    this.saving.set(true);
    this.serverError.set('');

    const payload: RazaInput = {
      codigo: this.form.controls.codigo.value.trim().toUpperCase(),
      nombre: this.form.controls.nombre.value.trim(),
      descripcion: this.form.controls.descripcion.value?.trim() || null,
    };

    const obs = this.esEditar && this.data.raza
      ? this.service.update(this.data.raza.id_raza, payload)
      : this.service.create(payload);

    obs.subscribe({
      next: (raza) => {
        this.saving.set(false);
        this.dialogRef.close(raza);
      },
      error: (err) => {
        this.saving.set(false);
        const errors = err?.error;
        if (typeof errors === 'object' && errors !== null) {
          const first = Object.values(errors)[0];
          this.serverError.set(Array.isArray(first) ? String(first[0]) : String(first));
        } else {
          this.serverError.set('No se pudo guardar la raza');
        }
      },
    });
  }
}
