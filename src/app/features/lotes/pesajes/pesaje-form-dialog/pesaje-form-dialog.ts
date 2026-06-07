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

import { PesajeLote, PesajeLoteInput } from '../../../../shared/models/pesaje-lote.model';
import { Lote } from '../../../../shared/models/lote.model';
import { TIPO_PESAJE_LOTE_OPTIONS, TipoPesajeLote } from '../../../../shared/models/tipo-pesaje-lote.enum';
import { LoteService } from '../../services/lote.service';
import { PesajeLoteService } from '../../services/pesaje-lote.service';

@Component({
  selector: 'app-pesaje-form-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule,
    MatSelectModule, MatButtonModule, MatProgressSpinnerModule,
    MatDatepickerModule, MatNativeDateModule,
  ],
  templateUrl: './pesaje-form-dialog.html',
  styleUrl: './pesaje-form-dialog.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PesajeFormDialog {
  private readonly fb = inject(FormBuilder);
  private readonly loteService = inject(LoteService);
  private readonly service = inject(PesajeLoteService);
  private readonly dialogRef = inject(MatDialogRef<PesajeFormDialog, PesajeLote>);

  readonly saving = signal<boolean>(false);
  readonly serverError = signal<string>('');
  readonly lotes = signal<Lote[]>([]);
  readonly tipoOpciones = TIPO_PESAJE_LOTE_OPTIONS;

  readonly form = this.fb.nonNullable.group({
    lote: [0, [Validators.required, Validators.min(1)]],
    fecha: [new Date(), [Validators.required]],
    tipo: [TipoPesajeLote.Muestreo, [Validators.required]],
    n_animales_pesados: [1, [Validators.required, Validators.min(1)]],
    peso_total_kg: ['', [Validators.required]],
    observaciones: [''],
  });

  constructor() {
    this.loteService.list({ ordering: '-fecha_ingreso' }).subscribe({
      next: (data) => this.lotes.set(data),
    });
  }

  private toIsoDate(d: Date): string {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  pesoPromedio(): string {
    const total = Number(this.form.controls.peso_total_kg.value) || 0;
    const n = Number(this.form.controls.n_animales_pesados.value) || 1;
    return (total / n).toFixed(2);
  }

  guardar(): void {
    if (this.form.invalid || this.saving()) return;
    this.saving.set(true);
    this.serverError.set('');

    const v = this.form.getRawValue();
    const payload: PesajeLoteInput = {
      lote: v.lote,
      fecha: this.toIsoDate(v.fecha),
      tipo: v.tipo,
      n_animales_pesados: Number(v.n_animales_pesados),
      peso_total_kg: String(v.peso_total_kg),
      observaciones: v.observaciones?.trim() || null,
    };

    this.service.create(payload).subscribe({
      next: (p) => { this.saving.set(false); this.dialogRef.close(p); },
      error: (err) => {
        this.saving.set(false);
        const errors = err?.error;
        if (typeof errors === 'object' && errors !== null) {
          const first = Object.values(errors)[0];
          this.serverError.set(Array.isArray(first) ? String(first[0]) : String(first));
        } else { this.serverError.set('No se pudo registrar el pesaje'); }
      },
    });
  }
}
