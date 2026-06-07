import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';

import { TipoAlimento, TipoAlimentoInput } from '../../../../shared/models/tipo-alimento.model';
import { FASE_OBJETIVO_OPTIONS, FaseObjetivo } from '../../../../shared/models/fase-objetivo.enum';
import { TipoAlimentoService } from '../../services/tipo-alimento.service';

export interface TipoAlimentoFormDialogData {
  mode: 'create' | 'edit';
  tipo?: TipoAlimento;
}

@Component({
  selector: 'app-tipo-alimento-form-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule,
    MatSelectModule, MatCheckboxModule, MatButtonModule, MatProgressSpinnerModule,
  ],
  templateUrl: './tipo-alimento-form-dialog.html',
  styleUrl: './tipo-alimento-form-dialog.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TipoAlimentoFormDialog {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(TipoAlimentoService);
  private readonly dialogRef = inject(MatDialogRef<TipoAlimentoFormDialog, TipoAlimento>);
  protected readonly data = inject<TipoAlimentoFormDialogData>(MAT_DIALOG_DATA);

  readonly saving = signal<boolean>(false);
  readonly serverError = signal<string>('');
  readonly esEditar = this.data.mode === 'edit';
  readonly faseOpciones = FASE_OBJETIVO_OPTIONS;

  readonly form = this.fb.nonNullable.group({
    codigo: [this.data.tipo?.codigo ?? '', [Validators.required, Validators.maxLength(30)]],
    nombre: [this.data.tipo?.nombre ?? '', [Validators.required, Validators.maxLength(80)]],
    fase_objetivo: [this.data.tipo?.fase_objetivo ?? FaseObjetivo.Inicio, [Validators.required]],
    descripcion: [this.data.tipo?.descripcion ?? ''],
    proteina_pct: [this.data.tipo?.proteina_pct ?? ''],
    energia_kcal_kg: [this.data.tipo?.energia_kcal_kg ?? ''],
    stock_minimo_kg: [this.data.tipo?.stock_minimo_kg ?? '0', [Validators.required]],
    activo: [this.data.tipo?.activo ?? true],
  });

  guardar(): void {
    if (this.form.invalid || this.saving()) return;
    this.saving.set(true);
    this.serverError.set('');

    const v = this.form.getRawValue();
    const payload: TipoAlimentoInput = {
      codigo: v.codigo.trim().toUpperCase(),
      nombre: v.nombre.trim(),
      fase_objetivo: v.fase_objetivo,
      descripcion: v.descripcion?.trim() || null,
      proteina_pct: v.proteina_pct ? String(v.proteina_pct) : null,
      energia_kcal_kg: v.energia_kcal_kg ? String(v.energia_kcal_kg) : null,
      stock_minimo_kg: String(v.stock_minimo_kg ?? 0),
      activo: v.activo,
    };

    const obs = this.esEditar && this.data.tipo
      ? this.service.update(this.data.tipo.id_tipo_alimento, payload)
      : this.service.create(payload);

    obs.subscribe({
      next: (tipo) => { this.saving.set(false); this.dialogRef.close(tipo); },
      error: (err) => {
        this.saving.set(false);
        const errors = err?.error;
        if (typeof errors === 'object' && errors !== null) {
          const first = Object.values(errors)[0];
          this.serverError.set(Array.isArray(first) ? String(first[0]) : String(first));
        } else {
          this.serverError.set('No se pudo guardar el tipo de alimento');
        }
      },
    });
  }
}
