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

import { AjusteInventario, AjusteInventarioInput } from '../../../../shared/models/ajuste-inventario.model';
import { MOTIVO_AJUSTE_OPTIONS, MotivoAjuste } from '../../../../shared/models/motivo-ajuste.enum';
import { TipoAlimento } from '../../../../shared/models/tipo-alimento.model';
import { TipoAlimentoService } from '../../services/tipo-alimento.service';
import { AjusteInventarioService } from '../../services/ajuste-inventario.service';

@Component({
  selector: 'app-ajuste-form-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule,
    MatSelectModule, MatButtonModule, MatProgressSpinnerModule,
    MatDatepickerModule, MatNativeDateModule,
  ],
  templateUrl: './ajuste-form-dialog.html',
  styleUrl: './ajuste-form-dialog.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AjusteFormDialog {
  private readonly fb = inject(FormBuilder);
  private readonly tiposService = inject(TipoAlimentoService);
  private readonly service = inject(AjusteInventarioService);
  private readonly dialogRef = inject(MatDialogRef<AjusteFormDialog, AjusteInventario>);

  readonly saving = signal<boolean>(false);
  readonly serverError = signal<string>('');
  readonly tipos = signal<TipoAlimento[]>([]);
  readonly motivoOpciones = MOTIVO_AJUSTE_OPTIONS;

  readonly form = this.fb.nonNullable.group({
    tipo_alimento: [0, [Validators.required, Validators.min(1)]],
    fecha: [new Date(), [Validators.required]],
    motivo: [MotivoAjuste.Merma, [Validators.required]],
    delta_kg: ['', [Validators.required]],
    observaciones: ['', [Validators.required, Validators.minLength(5)]],
  });

  constructor() {
    this.tiposService.list(undefined, 'codigo').subscribe({
      next: (data) => this.tipos.set(data.filter((t) => t.activo)),
    });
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
    const payload: AjusteInventarioInput = {
      tipo_alimento: v.tipo_alimento,
      fecha: this.toIsoDate(v.fecha),
      motivo: v.motivo,
      delta_kg: String(v.delta_kg),
      observaciones: v.observaciones.trim(),
    };

    this.service.create(payload).subscribe({
      next: (ajuste) => { this.saving.set(false); this.dialogRef.close(ajuste); },
      error: (err) => {
        this.saving.set(false);
        const errors = err?.error;
        if (typeof errors === 'object' && errors !== null) {
          const first = Object.values(errors)[0];
          this.serverError.set(Array.isArray(first) ? String(first[0]) : String(first));
        } else { this.serverError.set('No se pudo registrar el ajuste'); }
      },
    });
  }
}
