import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';

import { Cliente, ClienteInput } from '../../../../shared/models/cliente.model';
import { TIPO_CLIENTE_OPTIONS, TipoCliente } from '../../../../shared/models/tipo-cliente.enum';
import { ClienteService } from '../../services/cliente.service';

export interface ClienteFormDialogData {
  mode: 'create' | 'edit';
  cliente?: Cliente;
}

@Component({
  selector: 'app-cliente-form-dialog',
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
  templateUrl: './cliente-form-dialog.html',
  styleUrl: './cliente-form-dialog.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClienteFormDialog {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(ClienteService);
  private readonly dialogRef = inject(MatDialogRef<ClienteFormDialog, Cliente>);
  protected readonly data = inject<ClienteFormDialogData>(MAT_DIALOG_DATA);

  readonly saving = signal<boolean>(false);
  readonly serverError = signal<string>('');
  readonly esEditar = this.data.mode === 'edit';
  readonly tipoOpciones = TIPO_CLIENTE_OPTIONS;

  readonly form = this.fb.nonNullable.group({
    codigo: [this.data.cliente?.codigo ?? '', [Validators.required, Validators.maxLength(30)]],
    nombre: [this.data.cliente?.nombre ?? '', [Validators.required, Validators.maxLength(150)]],
    tipo: [this.data.cliente?.tipo ?? TipoCliente.Matadero, [Validators.required]],
    identificacion: [this.data.cliente?.identificacion ?? '', [Validators.maxLength(30)]],
    telefono: [this.data.cliente?.telefono ?? '', [Validators.maxLength(20)]],
    correo: [this.data.cliente?.correo ?? '', [Validators.email, Validators.maxLength(150)]],
    direccion: [this.data.cliente?.direccion ?? '', [Validators.maxLength(255)]],
    activo: [this.data.cliente?.activo ?? true],
  });

  guardar(): void {
    if (this.form.invalid || this.saving()) return;
    this.saving.set(true);
    this.serverError.set('');

    const v = this.form.getRawValue();
    const payload: ClienteInput = {
      codigo: v.codigo.trim().toUpperCase(),
      nombre: v.nombre.trim(),
      tipo: v.tipo,
      identificacion: v.identificacion?.trim() || null,
      telefono: v.telefono?.trim() || null,
      correo: v.correo?.trim() || null,
      direccion: v.direccion?.trim() || null,
      activo: v.activo,
    };

    const obs = this.esEditar && this.data.cliente
      ? this.service.update(this.data.cliente.id_cliente, payload)
      : this.service.create(payload);

    obs.subscribe({
      next: (cliente) => {
        this.saving.set(false);
        this.dialogRef.close(cliente);
      },
      error: (err) => {
        this.saving.set(false);
        const errors = err?.error;
        if (typeof errors === 'object' && errors !== null) {
          const first = Object.values(errors)[0];
          this.serverError.set(Array.isArray(first) ? String(first[0]) : String(first));
        } else {
          this.serverError.set('No se pudo guardar el cliente');
        }
      },
    });
  }
}
