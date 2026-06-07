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

import { Semental, SementalInput } from '../../../../shared/models/semental.model';
import { Raza } from '../../../../shared/models/raza.model';
import { RazaService } from '../../../catalogos/services/raza.service';
import { SementalService } from '../../services/semental.service';

export interface SementalFormDialogData {
  mode: 'create' | 'edit';
  semental?: Semental;
}

@Component({
  selector: 'app-semental-form-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule,
    MatSelectModule, MatCheckboxModule, MatButtonModule, MatProgressSpinnerModule,
    MatDatepickerModule, MatNativeDateModule,
  ],
  templateUrl: './semental-form-dialog.html',
  styleUrl: './semental-form-dialog.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SementalFormDialog {
  private readonly fb = inject(FormBuilder);
  private readonly razaService = inject(RazaService);
  private readonly service = inject(SementalService);
  private readonly dialogRef = inject(MatDialogRef<SementalFormDialog, Semental>);
  protected readonly data = inject<SementalFormDialogData>(MAT_DIALOG_DATA);

  readonly saving = signal<boolean>(false);
  readonly serverError = signal<string>('');
  readonly esEditar = this.data.mode === 'edit';
  readonly razas = signal<Raza[]>([]);

  readonly form = this.fb.nonNullable.group({
    chapeta: [this.data.semental?.chapeta ?? '', [Validators.required, Validators.maxLength(40)]],
    raza_id: [this.data.semental?.raza?.id_raza ?? null as number | null],
    fecha_nacimiento: [this.data.semental?.fecha_nacimiento ? new Date(this.data.semental.fecha_nacimiento) : null as Date | null],
    procedencia: [this.data.semental?.procedencia ?? '', [Validators.maxLength(150)]],
    activo: [this.data.semental?.activo ?? true],
  });

  constructor() {
    this.razaService.list(undefined, 'nombre').subscribe({ next: (data) => this.razas.set(data) });
  }

  private toIsoDate(d: Date | null): string | null {
    if (!d) return null;
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  guardar(): void {
    if (this.form.invalid || this.saving()) return;
    this.saving.set(true);
    this.serverError.set('');

    const v = this.form.getRawValue();
    const payload: SementalInput = {
      chapeta: v.chapeta.trim().toUpperCase(),
      raza_id: v.raza_id,
      fecha_nacimiento: this.toIsoDate(v.fecha_nacimiento),
      procedencia: v.procedencia?.trim() || null,
      activo: v.activo,
    };

    const obs = this.esEditar && this.data.semental
      ? this.service.update(this.data.semental.id_semental, payload)
      : this.service.create(payload);

    obs.subscribe({
      next: (s) => { this.saving.set(false); this.dialogRef.close(s); },
      error: (err) => {
        this.saving.set(false);
        const errors = err?.error;
        if (typeof errors === 'object' && errors !== null) {
          const first = Object.values(errors)[0];
          this.serverError.set(Array.isArray(first) ? String(first[0]) : String(first));
        } else { this.serverError.set('No se pudo guardar el semental'); }
      },
    });
  }
}
