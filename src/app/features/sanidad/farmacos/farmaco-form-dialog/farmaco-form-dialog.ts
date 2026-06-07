import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';

import { Farmaco, FarmacoInput } from '../../../../shared/models/farmaco.model';
import {
  CATEGORIA_FARMACO_OPTIONS,
  CategoriaFarmaco,
} from '../../../../shared/models/categoria-farmaco.enum';
import {
  VIA_ADMINISTRACION_OPTIONS,
  ViaAdministracion,
} from '../../../../shared/models/via-administracion.enum';
import { FarmacoService } from '../../services/farmaco.service';

export interface FarmacoFormDialogData {
  mode: 'create' | 'edit';
  farmaco?: Farmaco;
}

@Component({
  selector: 'app-farmaco-form-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule,
    MatSelectModule, MatCheckboxModule, MatButtonModule, MatProgressSpinnerModule,
  ],
  templateUrl: './farmaco-form-dialog.html',
  styleUrl: './farmaco-form-dialog.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FarmacoFormDialog {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(FarmacoService);
  private readonly dialogRef = inject(MatDialogRef<FarmacoFormDialog, Farmaco>);
  protected readonly data = inject<FarmacoFormDialogData>(MAT_DIALOG_DATA);

  readonly saving = signal<boolean>(false);
  readonly serverError = signal<string>('');
  readonly esEditar = this.data.mode === 'edit';
  readonly categoriaOpciones = CATEGORIA_FARMACO_OPTIONS;
  readonly viaOpciones = VIA_ADMINISTRACION_OPTIONS;

  readonly form = this.fb.nonNullable.group({
    codigo: [this.data.farmaco?.codigo ?? '', [Validators.required, Validators.maxLength(30)]],
    nombre_comercial: [this.data.farmaco?.nombre_comercial ?? '', [Validators.required, Validators.maxLength(120)]],
    principio_activo: [this.data.farmaco?.principio_activo ?? '', [Validators.required, Validators.maxLength(120)]],
    categoria: [this.data.farmaco?.categoria ?? CategoriaFarmaco.Antibiotico, [Validators.required]],
    via_default: [this.data.farmaco?.via_default ?? null as ViaAdministracion | null],
    dosis_estandar: [this.data.farmaco?.dosis_estandar ?? '', [Validators.maxLength(80)]],
    unidad: [this.data.farmaco?.unidad ?? 'ml', [Validators.required, Validators.maxLength(15)]],
    periodo_retiro_dias: [this.data.farmaco?.periodo_retiro_dias ?? 0, [Validators.required, Validators.min(0)]],
    presentacion: [this.data.farmaco?.presentacion ?? '', [Validators.maxLength(80)]],
    stock_minimo: [this.data.farmaco?.stock_minimo ?? '0', [Validators.required]],
    activo: [this.data.farmaco?.activo ?? true],
  });

  guardar(): void {
    if (this.form.invalid || this.saving()) return;
    this.saving.set(true);
    this.serverError.set('');

    const v = this.form.getRawValue();
    const payload: FarmacoInput = {
      codigo: v.codigo.trim().toUpperCase(),
      nombre_comercial: v.nombre_comercial.trim(),
      principio_activo: v.principio_activo.trim(),
      categoria: v.categoria,
      via_default: v.via_default,
      dosis_estandar: v.dosis_estandar?.trim() || null,
      unidad: v.unidad.trim(),
      periodo_retiro_dias: Number(v.periodo_retiro_dias),
      presentacion: v.presentacion?.trim() || null,
      stock_minimo: String(v.stock_minimo),
      activo: v.activo,
    };

    const obs = this.esEditar && this.data.farmaco
      ? this.service.update(this.data.farmaco.id_farmaco, payload)
      : this.service.create(payload);

    obs.subscribe({
      next: (f) => { this.saving.set(false); this.dialogRef.close(f); },
      error: (err) => {
        this.saving.set(false);
        const errors = err?.error;
        if (typeof errors === 'object' && errors !== null) {
          const first = Object.values(errors)[0];
          this.serverError.set(Array.isArray(first) ? String(first[0]) : String(first));
        } else { this.serverError.set('No se pudo guardar el fármaco'); }
      },
    });
  }
}
