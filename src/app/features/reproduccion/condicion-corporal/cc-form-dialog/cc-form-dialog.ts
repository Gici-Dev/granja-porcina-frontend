import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatNativeDateModule } from '@angular/material/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';

import { CondicionCorporal, CondicionCorporalInput } from '../../../../shared/models/condicion-corporal.model';
import { Cerda } from '../../../../shared/models/cerda.model';
import { CerdaService } from '../../services/cerda.service';
import { CondicionCorporalService } from '../../services/condicion-corporal.service';

@Component({
  selector: 'app-cc-form-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule,
    MatSelectModule, MatButtonModule, MatProgressSpinnerModule, MatIconModule,
    MatDatepickerModule, MatNativeDateModule,
  ],
  templateUrl: './cc-form-dialog.html',
  styleUrl: './cc-form-dialog.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CcFormDialog {
  private readonly fb = inject(FormBuilder);
  private readonly cerdaService = inject(CerdaService);
  private readonly service = inject(CondicionCorporalService);
  private readonly dialogRef = inject(MatDialogRef<CcFormDialog, CondicionCorporal>);

  readonly saving = signal<boolean>(false);
  readonly simulando = signal<boolean>(false);
  readonly racionSugerida = signal<string>('');
  readonly serverError = signal<string>('');
  readonly cerdas = signal<Cerda[]>([]);

  readonly calificaciones = [1, 2, 3, 4, 5];

  readonly form = this.fb.nonNullable.group({
    cerda: [0, [Validators.required, Validators.min(1)]],
    fecha: [new Date(), [Validators.required]],
    calificacion: [3, [Validators.required, Validators.min(1), Validators.max(5)]],
    dia_gestacion: [null as number | null],
    racion_aplicada_kg: [''],
    justificacion: [''],
  });

  constructor() {
    this.cerdaService.list({ activa: true, ordering: 'chapeta' }).subscribe({
      next: (data) => this.cerdas.set(data),
    });
  }

  private toIsoDate(d: Date): string {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  simular(): void {
    const v = this.form.getRawValue();
    if (this.simulando()) return;
    this.simulando.set(true);
    this.service.simular({
      calificacion: v.calificacion,
      dia_gestacion: v.dia_gestacion,
    }).subscribe({
      next: (r) => {
        this.simulando.set(false);
        this.racionSugerida.set(r.racion_sugerida_kg);
      },
      error: () => { this.simulando.set(false); this.racionSugerida.set(''); },
    });
  }

  guardar(): void {
    if (this.form.invalid || this.saving()) return;
    this.saving.set(true);
    this.serverError.set('');

    const v = this.form.getRawValue();
    const payload: CondicionCorporalInput = {
      cerda: v.cerda,
      ciclo: null,
      fecha: this.toIsoDate(v.fecha),
      calificacion: v.calificacion,
      dia_gestacion: v.dia_gestacion,
      racion_aplicada_kg: v.racion_aplicada_kg ? String(v.racion_aplicada_kg) : null,
      justificacion: v.justificacion?.trim() || null,
    };

    this.service.create(payload).subscribe({
      next: (c) => { this.saving.set(false); this.dialogRef.close(c); },
      error: (err) => {
        this.saving.set(false);
        const errors = err?.error;
        if (typeof errors === 'object' && errors !== null) {
          const first = Object.values(errors)[0];
          this.serverError.set(Array.isArray(first) ? String(first[0]) : String(first));
        } else { this.serverError.set('No se pudo guardar'); }
      },
    });
  }
}
