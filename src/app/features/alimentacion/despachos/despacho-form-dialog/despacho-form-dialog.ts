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

import { DespachoAlimento, DespachoAlimentoInput } from '../../../../shared/models/despacho-alimento.model';
import { Lote } from '../../../../shared/models/lote.model';
import { TipoAlimento } from '../../../../shared/models/tipo-alimento.model';
import { TURNO_OPTIONS, Turno } from '../../../../shared/models/turno.enum';
import { TipoAlimentoService } from '../../services/tipo-alimento.service';
import { DespachoAlimentoService } from '../../services/despacho-alimento.service';
import { LoteService } from '../../../lotes/services/lote.service';

@Component({
  selector: 'app-despacho-form-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule,
    MatSelectModule, MatButtonModule, MatProgressSpinnerModule,
    MatDatepickerModule, MatNativeDateModule,
  ],
  templateUrl: './despacho-form-dialog.html',
  styleUrl: './despacho-form-dialog.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DespachoFormDialog {
  private readonly fb = inject(FormBuilder);
  private readonly tiposService = inject(TipoAlimentoService);
  private readonly loteService = inject(LoteService);
  private readonly service = inject(DespachoAlimentoService);
  private readonly dialogRef = inject(MatDialogRef<DespachoFormDialog, DespachoAlimento>);

  readonly saving = signal<boolean>(false);
  readonly serverError = signal<string>('');
  readonly tipos = signal<TipoAlimento[]>([]);
  readonly lotes = signal<Lote[]>([]);
  readonly turnoOpciones = TURNO_OPTIONS;

  readonly form = this.fb.nonNullable.group({
    lote: [0, [Validators.required, Validators.min(1)]],
    tipo_alimento: [0, [Validators.required, Validators.min(1)]],
    corral: [null as number | null],
    cantidad_kg: ['', [Validators.required]],
    fecha: [new Date(), [Validators.required]],
    hora: [this.horaActual(), [Validators.required]],
    turno: [this.turnoActual(), [Validators.required]],
    observaciones: [''],
  });

  constructor() {
    this.tiposService.list(undefined, 'codigo').subscribe({
      next: (data) => this.tipos.set(data.filter((t) => t.activo)),
    });
    this.loteService.list({ ordering: '-fecha_ingreso' }).subscribe({
      next: (data) => this.lotes.set(data),
    });
  }

  private horaActual(): string {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  }

  private turnoActual(): Turno {
    const h = new Date().getHours();
    if (h < 12) return Turno.Manana;
    if (h < 18) return Turno.Tarde;
    return Turno.Noche;
  }

  private toIsoDate(d: Date): string {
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
    const payload: DespachoAlimentoInput = {
      lote: v.lote,
      corral: v.corral,
      tipo_alimento: v.tipo_alimento,
      cantidad_kg: String(v.cantidad_kg),
      fecha: this.toIsoDate(v.fecha),
      hora: v.hora.length === 5 ? `${v.hora}:00` : v.hora,
      turno: v.turno,
      observaciones: v.observaciones?.trim() || null,
    };

    this.service.create(payload).subscribe({
      next: (d) => { this.saving.set(false); this.dialogRef.close(d); },
      error: (err) => {
        this.saving.set(false);
        const errors = err?.error;
        if (typeof errors === 'object' && errors !== null) {
          const first = Object.values(errors)[0];
          this.serverError.set(Array.isArray(first) ? String(first[0]) : String(first));
        } else { this.serverError.set('No se pudo registrar el despacho'); }
      },
    });
  }
}
