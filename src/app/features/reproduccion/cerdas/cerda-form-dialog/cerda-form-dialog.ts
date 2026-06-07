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

import { Cerda, CerdaInput } from '../../../../shared/models/cerda.model';
import { Raza } from '../../../../shared/models/raza.model';
import {
  ESTADO_REPRODUCTIVO_OPTIONS,
  EstadoReproductivo,
} from '../../../../shared/models/estado-reproductivo.enum';
import { RazaService } from '../../../catalogos/services/raza.service';
import { CerdaService } from '../../services/cerda.service';

export interface CerdaFormDialogData {
  mode: 'create' | 'edit';
  cerda?: Cerda;
}

@Component({
  selector: 'app-cerda-form-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule,
    MatSelectModule, MatCheckboxModule, MatButtonModule, MatProgressSpinnerModule,
    MatDatepickerModule, MatNativeDateModule,
  ],
  templateUrl: './cerda-form-dialog.html',
  styleUrl: './cerda-form-dialog.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CerdaFormDialog {
  private readonly fb = inject(FormBuilder);
  private readonly razaService = inject(RazaService);
  private readonly service = inject(CerdaService);
  private readonly dialogRef = inject(MatDialogRef<CerdaFormDialog, Cerda>);
  protected readonly data = inject<CerdaFormDialogData>(MAT_DIALOG_DATA);

  readonly saving = signal<boolean>(false);
  readonly serverError = signal<string>('');
  readonly esEditar = this.data.mode === 'edit';
  readonly razas = signal<Raza[]>([]);
  readonly estadoOpciones = ESTADO_REPRODUCTIVO_OPTIONS;

  readonly form = this.fb.nonNullable.group({
    chapeta: [this.data.cerda?.chapeta ?? '', [Validators.required, Validators.maxLength(40)]],
    raza_id: [this.data.cerda?.raza?.id_raza ?? null as number | null],
    fecha_nacimiento: [
      this.data.cerda?.fecha_nacimiento ? new Date(this.data.cerda.fecha_nacimiento) : null as Date | null,
      [Validators.required],
    ],
    procedencia: [this.data.cerda?.procedencia ?? '', [Validators.maxLength(150)]],
    es_reemplazo: [this.data.cerda?.es_reemplazo ?? false],
    observaciones: [this.data.cerda?.observaciones ?? ''],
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
    const fechaIso = this.toIsoDate(v.fecha_nacimiento);
    if (!fechaIso) { this.saving.set(false); this.serverError.set('Fecha de nacimiento requerida'); return; }

    const payload: CerdaInput = {
      chapeta: v.chapeta.trim().toUpperCase(),
      raza_id: v.raza_id,
      fecha_nacimiento: fechaIso,
      procedencia: v.procedencia?.trim() || null,
      es_reemplazo: v.es_reemplazo,
      observaciones: v.observaciones?.trim() || null,
    };

    const obs = this.esEditar && this.data.cerda
      ? this.service.update(this.data.cerda.id_cerda, payload)
      : this.service.create(payload);

    obs.subscribe({
      next: (c) => { this.saving.set(false); this.dialogRef.close(c); },
      error: (err) => {
        this.saving.set(false);
        const errors = err?.error;
        if (typeof errors === 'object' && errors !== null) {
          const first = Object.values(errors)[0];
          this.serverError.set(Array.isArray(first) ? String(first[0]) : String(first));
        } else { this.serverError.set('No se pudo guardar la cerda'); }
      },
    });
  }
}
