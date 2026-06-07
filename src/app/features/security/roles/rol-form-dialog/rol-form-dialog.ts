import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { Rol } from '../../../../shared/models/rol.model';
import { RolAdminService, RolInput } from '../../services/rol-admin.service';

export interface RolFormDialogData {
  mode: 'create' | 'edit';
  rol?: Rol;
}

@Component({
  selector: 'app-rol-form-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule,
    MatCheckboxModule, MatButtonModule, MatProgressSpinnerModule,
  ],
  templateUrl: './rol-form-dialog.html',
  styleUrl: './rol-form-dialog.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RolFormDialog {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(RolAdminService);
  private readonly dialogRef = inject(MatDialogRef<RolFormDialog, Rol>);
  protected readonly data = inject<RolFormDialogData>(MAT_DIALOG_DATA);

  readonly saving = signal<boolean>(false);
  readonly serverError = signal<string>('');
  readonly esEditar = this.data.mode === 'edit';

  readonly form = this.fb.nonNullable.group({
    codigo: [this.data.rol?.codigo ?? '', [Validators.required, Validators.maxLength(30)]],
    nombre: [this.data.rol?.nombre ?? '', [Validators.required, Validators.maxLength(60)]],
    descripcion: [this.data.rol?.descripcion ?? ''],
    activo: [this.data.rol?.activo ?? true],
  });

  guardar(): void {
    if (this.form.invalid || this.saving()) return;
    this.saving.set(true);
    this.serverError.set('');

    const v = this.form.getRawValue();
    const payload: RolInput = {
      codigo: v.codigo.trim().toUpperCase(),
      nombre: v.nombre.trim(),
      descripcion: v.descripcion?.trim() || null,
      activo: v.activo,
    };

    const obs = this.esEditar && this.data.rol
      ? this.service.update(this.data.rol.id_rol, payload)
      : this.service.create(payload);

    obs.subscribe({
      next: (r) => { this.saving.set(false); this.dialogRef.close(r); },
      error: (err) => {
        this.saving.set(false);
        const errors = err?.error;
        if (typeof errors === 'object' && errors !== null) {
          const first = Object.values(errors)[0];
          this.serverError.set(Array.isArray(first) ? String(first[0]) : String(first));
        } else { this.serverError.set('No se pudo guardar el rol'); }
      },
    });
  }
}
