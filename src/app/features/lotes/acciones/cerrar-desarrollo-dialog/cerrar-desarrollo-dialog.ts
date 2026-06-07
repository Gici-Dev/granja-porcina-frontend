import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatNativeDateModule } from '@angular/material/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { CerrarDesarrolloInput } from '../../../../shared/models/lote-acciones.model';
import { Lote } from '../../../../shared/models/lote.model';
import { LoteAccionesService } from '../../services/lote-acciones.service';

export interface CerrarDesarrolloDialogData { lote: Lote; }

@Component({
  selector: 'app-cerrar-desarrollo-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule,
    MatButtonModule, MatProgressSpinnerModule, MatDatepickerModule, MatNativeDateModule,
  ],
  templateUrl: './cerrar-desarrollo-dialog.html',
  styleUrl: './cerrar-desarrollo-dialog.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CerrarDesarrolloDialog {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(LoteAccionesService);
  private readonly dialogRef = inject(MatDialogRef<CerrarDesarrolloDialog, Lote>);
  protected readonly data = inject<CerrarDesarrolloDialogData>(MAT_DIALOG_DATA);

  readonly saving = signal<boolean>(false);
  readonly serverError = signal<string>('');

  readonly form = this.fb.nonNullable.group({
    peso_salida_kg: ['', [Validators.required]],
    fecha_salida: [new Date(), [Validators.required]],
    consumo_acumulado_kg: ['0'],
  });

  private toIso(d: Date): string {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  guardar(): void {
    if (this.form.invalid || this.saving()) return;
    this.saving.set(true);
    this.serverError.set('');

    const v = this.form.getRawValue();
    const payload: CerrarDesarrolloInput = {
      peso_salida_kg: String(v.peso_salida_kg),
      fecha_salida: this.toIso(v.fecha_salida),
      consumo_acumulado_kg: String(v.consumo_acumulado_kg ?? 0),
    };

    this.service.cerrarDesarrollo(this.data.lote.id_lote, payload).subscribe({
      next: (l) => { this.saving.set(false); this.dialogRef.close(l); },
      error: (err) => {
        this.saving.set(false);
        const e = err?.error;
        if (typeof e === 'object' && e !== null) {
          const first = Object.values(e)[0];
          this.serverError.set(Array.isArray(first) ? String(first[0]) : String(first));
        } else { this.serverError.set('No se pudo cerrar el lote'); }
      },
    });
  }
}
