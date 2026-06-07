import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatNativeDateModule } from '@angular/material/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';

import { MovimientoLote, MovimientoLoteInput } from '../../../../shared/models/movimiento-lote.model';
import { Lote } from '../../../../shared/models/lote.model';
import { LoteService } from '../../services/lote.service';
import { MovimientoLoteService } from '../../services/movimiento-lote.service';

@Component({
  selector: 'app-movimiento-form-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule,
    MatSelectModule, MatButtonModule, MatProgressSpinnerModule,
    MatDatepickerModule, MatNativeDateModule,
  ],
  templateUrl: './movimiento-form-dialog.html',
  styleUrl: './movimiento-form-dialog.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MovimientoFormDialog {
  private readonly fb = inject(FormBuilder);
  private readonly loteService = inject(LoteService);
  private readonly service = inject(MovimientoLoteService);
  private readonly dialogRef = inject(MatDialogRef<MovimientoFormDialog, MovimientoLote>);

  readonly saving = signal<boolean>(false);
  readonly serverError = signal<string>('');
  readonly lotes = signal<Lote[]>([]);

  readonly form = this.fb.nonNullable.group({
    lote: [0, [Validators.required, Validators.min(1)]],
    corral_origen: [null as number | null],
    corral_destino: [1, [Validators.required, Validators.min(1)]],
    fecha: [new Date(), [Validators.required]],
    n_animales: [1, [Validators.required, Validators.min(1)]],
    motivo: [''],
    observaciones: [''],
  });

  constructor() {
    this.loteService.list({ ordering: '-fecha_ingreso' }).subscribe({
      next: (d) => this.lotes.set(d),
    });
  }

  private toIsoDate(d: Date): string {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  guardar(): void {
    if (this.form.invalid || this.saving()) return;
    this.saving.set(true);
    this.serverError.set('');

    const v = this.form.getRawValue();
    const payload: MovimientoLoteInput = {
      lote: v.lote,
      corral_origen: v.corral_origen,
      corral_destino: Number(v.corral_destino),
      fecha: this.toIsoDate(v.fecha),
      n_animales: Number(v.n_animales),
      motivo: v.motivo?.trim() || null,
      observaciones: v.observaciones?.trim() || null,
    };

    this.service.create(payload).subscribe({
      next: (m) => { this.saving.set(false); this.dialogRef.close(m); },
      error: (err) => {
        this.saving.set(false);
        const errors = err?.error;
        if (typeof errors === 'object' && errors !== null) {
          const first = Object.values(errors)[0];
          this.serverError.set(Array.isArray(first) ? String(first[0]) : String(first));
        } else { this.serverError.set('No se pudo registrar el movimiento'); }
      },
    });
  }
}
