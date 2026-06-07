import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatNativeDateModule } from '@angular/material/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';

import { ChecklistInput, ChecklistSanitario } from '../../../../shared/models/sanidad.models';
import {
  ESTADO_BEBEDEROS_OPTIONS, EstadoBebederos,
  ESTADO_HECES_OPTIONS, EstadoHeces,
  INDICE_TOS_OPTIONS, IndiceTos,
  TURNO_CHECKLIST_OPTIONS, TurnoChecklist,
} from '../../../../shared/models/sanidad-enums';
import { Lote } from '../../../../shared/models/lote.model';
import { LoteService } from '../../../lotes/services/lote.service';
import { ChecklistService } from '../../services/checklist.service';

@Component({
  selector: 'app-checklist-form-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule,
    MatSelectModule, MatCheckboxModule, MatButtonModule, MatProgressSpinnerModule,
    MatDatepickerModule, MatNativeDateModule,
  ],
  templateUrl: './checklist-form-dialog.html',
  styleUrl: './checklist-form-dialog.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChecklistFormDialog {
  private readonly fb = inject(FormBuilder);
  private readonly loteService = inject(LoteService);
  private readonly service = inject(ChecklistService);
  private readonly dialogRef = inject(MatDialogRef<ChecklistFormDialog, ChecklistSanitario>);

  readonly saving = signal<boolean>(false);
  readonly serverError = signal<string>('');
  readonly lotes = signal<Lote[]>([]);

  readonly turnoOpciones = TURNO_CHECKLIST_OPTIONS;
  readonly hecesOpciones = ESTADO_HECES_OPTIONS;
  readonly bebederosOpciones = ESTADO_BEBEDEROS_OPTIONS;
  readonly tosOpciones = INDICE_TOS_OPTIONS;

  readonly form = this.fb.nonNullable.group({
    lote: [0, [Validators.required, Validators.min(1)]],
    corral: [null as number | null],
    fecha: [new Date(), [Validators.required]],
    turno: [this.turnoActual(), [Validators.required]],
    estado_heces: [EstadoHeces.Normal, [Validators.required]],
    estado_bebederos: [EstadoBebederos.Limpio, [Validators.required]],
    apertura_comedero_ok: [null as boolean | null],
    temperatura_galpon_c: [''],
    humedad_relativa_pct: [''],
    indice_tos: [IndiceTos.No as IndiceTos | null],
    observaciones: [''],
  });

  constructor() {
    this.loteService.list({ ordering: '-fecha_ingreso' }).subscribe({ next: (d) => this.lotes.set(d) });
  }

  private turnoActual(): TurnoChecklist {
    const h = new Date().getHours();
    if (h < 12) return TurnoChecklist.Manana;
    if (h < 18) return TurnoChecklist.Tarde;
    return TurnoChecklist.Noche;
  }

  private toIsoDate(d: Date): string {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  guardar(): void {
    if (this.form.invalid || this.saving()) return;
    this.saving.set(true);
    this.serverError.set('');

    const v = this.form.getRawValue();
    const payload: ChecklistInput = {
      lote: v.lote,
      corral: v.corral ?? null,
      fecha: this.toIsoDate(v.fecha),
      turno: v.turno,
      estado_heces: v.estado_heces,
      estado_bebederos: v.estado_bebederos,
      apertura_comedero_ok: v.apertura_comedero_ok,
      temperatura_galpon_c: v.temperatura_galpon_c ? String(v.temperatura_galpon_c) : null,
      humedad_relativa_pct: v.humedad_relativa_pct ? String(v.humedad_relativa_pct) : null,
      indice_tos: v.indice_tos,
      observaciones: v.observaciones?.trim() || null,
    };

    this.service.create(payload).subscribe({
      next: (c) => { this.saving.set(false); this.dialogRef.close(c); },
      error: (err) => {
        this.saving.set(false);
        const errors = err?.error;
        if (typeof errors === 'object' && errors !== null) {
          const first = Object.values(errors)[0];
          this.serverError.set(Array.isArray(first) ? String(first[0]) : String(first));
        } else { this.serverError.set('No se pudo guardar el checklist'); }
      },
    });
  }
}
