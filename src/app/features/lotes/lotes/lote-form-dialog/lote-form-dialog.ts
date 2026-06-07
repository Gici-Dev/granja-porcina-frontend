import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatNativeDateModule } from '@angular/material/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';

import { Lote, LoteInput } from '../../../../shared/models/lote.model';
import { ESTADO_LOTE_OPTIONS, EstadoLote } from '../../../../shared/models/estado-lote.enum';
import { FASE_NUTRICIONAL_OPTIONS, FaseNutricional } from '../../../../shared/models/fase-nutricional.enum';
import { TIPO_LOTE_OPTIONS, TipoLote } from '../../../../shared/models/tipo-lote.enum';
import { LoteService } from '../../services/lote.service';

export interface LoteFormDialogData {
  mode: 'create' | 'edit';
  lote?: Lote;
  tipoPreseleccionado?: TipoLote;
}

@Component({
  selector: 'app-lote-form-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule,
    MatSelectModule, MatButtonModule, MatProgressSpinnerModule,
    MatDatepickerModule, MatNativeDateModule,
  ],
  templateUrl: './lote-form-dialog.html',
  styleUrl: './lote-form-dialog.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoteFormDialog {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(LoteService);
  private readonly dialogRef = inject(MatDialogRef<LoteFormDialog, Lote>);
  protected readonly data = inject<LoteFormDialogData>(MAT_DIALOG_DATA);

  readonly saving = signal<boolean>(false);
  readonly serverError = signal<string>('');
  readonly esEditar = this.data.mode === 'edit';
  readonly tipoOpciones = TIPO_LOTE_OPTIONS;
  readonly estadoOpciones = ESTADO_LOTE_OPTIONS;
  readonly faseOpciones = FASE_NUTRICIONAL_OPTIONS;

  readonly form = this.fb.nonNullable.group({
    codigo: [this.data.lote?.codigo ?? '', [Validators.required, Validators.maxLength(30)]],
    tipo: [
      this.data.lote?.tipo ?? this.data.tipoPreseleccionado ?? TipoLote.Desarrollo,
      [Validators.required],
    ],
    corral_actual: [this.data.lote?.corral_actual ?? null as number | null],
    fecha_ingreso: [
      this.data.lote?.fecha_ingreso ? new Date(this.data.lote.fecha_ingreso) : new Date(),
      [Validators.required],
    ],
    n_animales_inicial: [this.data.lote?.n_animales_inicial ?? 1, [Validators.required, Validators.min(1)]],
    n_animales_actual: [this.data.lote?.n_animales_actual ?? 1, [Validators.required, Validators.min(0)]],
    peso_promedio_entrada_kg: [this.data.lote?.peso_promedio_entrada_kg ?? '', [Validators.required]],
    fase_nutricional: [this.data.lote?.fase_nutricional ?? null as FaseNutricional | null],
    estado: [this.data.lote?.estado ?? EstadoLote.Activo, [Validators.required]],
    observaciones: [this.data.lote?.observaciones ?? ''],
  });

  constructor() {
    // Si están creando, mantener animales actuales sincronizados con iniciales
    if (!this.esEditar) {
      this.form.controls.n_animales_inicial.valueChanges.subscribe((v) => {
        this.form.controls.n_animales_actual.setValue(v);
      });
    }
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
    const payload: LoteInput = {
      codigo: v.codigo.trim().toUpperCase(),
      tipo: v.tipo,
      corral_actual: v.corral_actual,
      lote_origen: null,
      fecha_ingreso: this.toIsoDate(v.fecha_ingreso),
      n_animales_inicial: Number(v.n_animales_inicial),
      n_animales_actual: Number(v.n_animales_actual),
      peso_promedio_entrada_kg: String(v.peso_promedio_entrada_kg),
      fase_nutricional: v.fase_nutricional,
      estado: v.estado,
      observaciones: v.observaciones?.trim() || null,
    };

    const obs = this.esEditar && this.data.lote
      ? this.service.update(this.data.lote.id_lote, payload)
      : this.service.create(payload);

    obs.subscribe({
      next: (l) => { this.saving.set(false); this.dialogRef.close(l); },
      error: (err) => {
        this.saving.set(false);
        const errors = err?.error;
        if (typeof errors === 'object' && errors !== null) {
          const first = Object.values(errors)[0];
          this.serverError.set(Array.isArray(first) ? String(first[0]) : String(first));
        } else { this.serverError.set('No se pudo guardar el lote'); }
      },
    });
  }
}
