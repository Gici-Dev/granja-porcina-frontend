import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';

import { Usuario } from '../../../../shared/models/usuario.model';
import { Rol } from '../../../../shared/models/rol.model';
import { UsuarioAdminService, UsuarioInput } from '../../services/usuario-admin.service';
import { RolAdminService } from '../../services/rol-admin.service';

export interface UsuarioFormDialogData {
  mode: 'create' | 'edit';
  usuario?: Usuario;
}

@Component({
  selector: 'app-usuario-form-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule,
    MatSelectModule, MatCheckboxModule, MatButtonModule, MatProgressSpinnerModule,
  ],
  templateUrl: './usuario-form-dialog.html',
  styleUrl: './usuario-form-dialog.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UsuarioFormDialog {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(UsuarioAdminService);
  private readonly rolService = inject(RolAdminService);
  private readonly dialogRef = inject(MatDialogRef<UsuarioFormDialog, Usuario>);
  protected readonly data = inject<UsuarioFormDialogData>(MAT_DIALOG_DATA);

  readonly saving = signal<boolean>(false);
  readonly serverError = signal<string>('');
  readonly esEditar = this.data.mode === 'edit';
  readonly roles = signal<Rol[]>([]);

  readonly form = this.fb.nonNullable.group({
    nombre: [this.data.usuario?.nombre ?? '', [Validators.required, Validators.maxLength(80)]],
    apellidos: [this.data.usuario?.apellidos ?? '', [Validators.required, Validators.maxLength(80)]],
    correo: [this.data.usuario?.correo ?? '', [Validators.required, Validators.email]],
    telefono: [this.data.usuario?.telefono ?? ''],
    rol_id: [this.data.usuario?.rol.id_rol ?? 0, [Validators.required, Validators.min(1)]],
    activo: [this.data.usuario?.activo ?? true],
    password: ['', this.esEditar ? [] : [Validators.required, Validators.minLength(8)]],
  });

  constructor() {
    this.rolService.listRoles().subscribe({ next: (data) => this.roles.set(data) });
  }

  guardar(): void {
    if (this.form.invalid || this.saving()) return;
    this.saving.set(true);
    this.serverError.set('');

    const v = this.form.getRawValue();
    const payload: UsuarioInput = {
      nombre: v.nombre.trim(),
      apellidos: v.apellidos.trim(),
      correo: v.correo.trim().toLowerCase(),
      telefono: v.telefono?.trim() || null,
      rol_id: v.rol_id,
      activo: v.activo,
    };
    if (v.password) payload.password = v.password;

    const obs = this.esEditar && this.data.usuario
      ? this.service.update(this.data.usuario.id_usuario, payload)
      : this.service.create(payload);

    obs.subscribe({
      next: (u) => { this.saving.set(false); this.dialogRef.close(u); },
      error: (err) => {
        this.saving.set(false);
        const errors = err?.error;
        if (typeof errors === 'object' && errors !== null) {
          const first = Object.values(errors)[0];
          this.serverError.set(Array.isArray(first) ? String(first[0]) : String(first));
        } else { this.serverError.set('No se pudo guardar el usuario'); }
      },
    });
  }
}
