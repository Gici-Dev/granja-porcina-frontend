import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatNativeDateModule } from '@angular/material/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { AperturaEngordeInput } from '../../../../shared/models/lote-acciones.model';
import { Lote } from '../../../../shared/models/lote.model';
import { LoteAccionesService } from '../../services/lote-acciones.service';

export interface AperturaEngordeDialogData { lote: Lote; }

@Component({
  selector: 'app-apertura-engorde-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule,
    MatButtonModule, MatProgressSpinnerModule, MatDatepickerModule, MatNativeDateModule,
  ],
  templateUrl: './apertura-engorde-dialog.html',
  styleUrl: './apertura-engorde-dialog.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AperturaEngordeDialog {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(LoteAccionesService);
  private readonly dialogRef = inject(MatDialogRef<AperturaEngordeDialog, Lote>);
  protected readonly data = inject<AperturaEngordeDialogData>(MAT_DIALOG_DATA);

  readonly saving = signal<boolean>(false);
  readonly serverError = signal<string>('');

  readonly form = this.fb.nonNullable.group({
    codigo: ['', [Validators.required, Validators.maxLength(30)]],
    corral_destino: [1, [Validators.required, Validators.min(1)]],
    fecha_ingreso: [new Date(), [Validators.required]],
    n_animales: [this.data.lote.n_animales_actual, [Validators.required, Validators.min(1)]],
    peso_promedio_entrada_kg: [this.data.lote.peso_promedio_actual_kg ?? '', [Validators.required]],
    observaciones: [''],
  });

  private toIso(d: Date): string {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  guardar(): void {
    if (this.form.invalid || this.saving()) return;
    this.saving.set(true);
    this.serverError.set('');

    const v = this.form.getRawValue();
    const payload: AperturaEngordeInput = {
      codigo: v.codigo.trim().toUpperCase(),
      corral_destino: Number(v.corral_destino),
      fecha_ingreso: this.toIso(v.fecha_ingreso),
      n_animales: Number(v.n_animales),
      peso_promedio_entrada_kg: String(v.peso_promedio_entrada_kg),
      observaciones: v.observaciones?.trim() || null,
    };

    this.service.aperturaEngorde(this.data.lote.id_lote, payload).subscribe({
      next: (l) => { this.saving.set(false); this.dialogRef.close(l); },
      error: (err) => {
        this.saving.set(false);
        const e = err?.error;
        if (typeof e === 'object' && e !== null) {
          const first = Object.values(e)[0];
          this.serverError.set(Array.isArray(first) ? String(first[0]) : String(first));
        } else { this.serverError.set('No se pudo abrir el lote de engorde'); }
      },
    });
  }
}
