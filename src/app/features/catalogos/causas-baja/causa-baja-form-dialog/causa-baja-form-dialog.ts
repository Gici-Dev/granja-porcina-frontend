import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';

import { CausaBaja, CausaBajaInput } from '../../../../shared/models/causa-baja.model';
import {
  SISTEMA_PATOLOGICO_OPTIONS,
  SistemaPatologico,
} from '../../../../shared/models/sistema-patologico.enum';
import { CausaBajaService } from '../../services/causa-baja.service';

export interface CausaBajaFormDialogData {
  mode: 'create' | 'edit';
  causa?: CausaBaja;
}

@Component({
  selector: 'app-causa-baja-form-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatCheckboxModule,
    MatButtonModule,
    MatProgressSpinnerModule,
  ],
  templateUrl: './causa-baja-form-dialog.html',
  styleUrl: './causa-baja-form-dialog.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CausaBajaFormDialog {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(CausaBajaService);
  private readonly dialogRef = inject(MatDialogRef<CausaBajaFormDialog, CausaBaja>);
  protected readonly data = inject<CausaBajaFormDialogData>(MAT_DIALOG_DATA);

  readonly saving = signal<boolean>(false);
  readonly serverError = signal<string>('');
  readonly esEditar = this.data.mode === 'edit';
  readonly sistemaOpciones = SISTEMA_PATOLOGICO_OPTIONS;

  readonly form = this.fb.nonNullable.group({
    codigo: [this.data.causa?.codigo ?? '', [Validators.required, Validators.maxLength(40)]],
    descripcion: [this.data.causa?.descripcion ?? '', [Validators.required, Validators.maxLength(150)]],
    sistema_patologico: [
      this.data.causa?.sistema_patologico ?? SistemaPatologico.Otra,
      [Validators.required],
    ],
    es_zoonosis: [this.data.causa?.es_zoonosis ?? false],
    requiere_validacion: [this.data.causa?.requiere_validacion ?? true],
    activa: [this.data.causa?.activa ?? true],
  });

  guardar(): void {
    if (this.form.invalid || this.saving()) return;
    this.saving.set(true);
    this.serverError.set('');

    const v = this.form.getRawValue();
    const payload: CausaBajaInput = {
      codigo: v.codigo.trim().toUpperCase(),
      descripcion: v.descripcion.trim(),
      sistema_patologico: v.sistema_patologico,
      es_zoonosis: v.es_zoonosis,
      requiere_validacion: v.requiere_validacion,
      activa: v.activa,
    };

    const obs = this.esEditar && this.data.causa
      ? this.service.update(this.data.causa.id_causa, payload)
      : this.service.create(payload);

    obs.subscribe({
      next: (causa) => {
        this.saving.set(false);
        this.dialogRef.close(causa);
      },
      error: (err) => {
        this.saving.set(false);
        const errors = err?.error;
        if (typeof errors === 'object' && errors !== null) {
          const first = Object.values(errors)[0];
          this.serverError.set(Array.isArray(first) ? String(first[0]) : String(first));
        } else {
          this.serverError.set('No se pudo guardar la causa');
        }
      },
    });
  }
}
