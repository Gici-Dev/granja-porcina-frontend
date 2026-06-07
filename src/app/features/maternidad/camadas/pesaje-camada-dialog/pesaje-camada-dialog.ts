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

import { Camada } from '../../../../shared/models/camada.model';
import { PesajeCamadaInput } from '../../../../shared/models/pesaje-camada.model';
import { TIPO_PESAJE_CAMADA_OPTIONS, TipoPesajeCamada } from '../../../../shared/models/tipo-pesaje-camada.enum';
import { PesajeCamadaService } from '../../services/pesaje-camada.service';

export interface PesajeCamadaDialogData {
  camada: Camada;
}

@Component({
  selector: 'app-pesaje-camada-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule,
    MatSelectModule, MatButtonModule, MatProgressSpinnerModule,
    MatDatepickerModule, MatNativeDateModule,
  ],
  templateUrl: './pesaje-camada-dialog.html',
  styleUrl: './pesaje-camada-dialog.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PesajeCamadaDialog {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(PesajeCamadaService);
  private readonly dialogRef = inject(MatDialogRef<PesajeCamadaDialog, boolean>);
  protected readonly data = inject<PesajeCamadaDialogData>(MAT_DIALOG_DATA);

  readonly saving = signal<boolean>(false);
  readonly serverError = signal<string>('');
  readonly tipoOpciones = TIPO_PESAJE_CAMADA_OPTIONS;

  readonly form = this.fb.nonNullable.group({
    fecha: [new Date(), [Validators.required]],
    tipo: [TipoPesajeCamada.Intermedio, [Validators.required]],
    n_lechones: [this.data.camada.lechones_actuales, [Validators.required, Validators.min(1)]],
    peso_total_kg: [''],
    peso_promedio_kg: [''],
    observaciones: [''],
  });

  private toIsoDate(d: Date): string {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  guardar(): void {
    if (this.form.invalid || this.saving()) return;
    const v = this.form.getRawValue();
    if (!v.peso_total_kg && !v.peso_promedio_kg) {
      this.serverError.set('Ingresa peso total o peso promedio');
      return;
    }
    this.saving.set(true);
    this.serverError.set('');

    const payload: PesajeCamadaInput = {
      camada: this.data.camada.id_camada,
      fecha: this.toIsoDate(v.fecha),
      tipo: v.tipo,
      n_lechones: Number(v.n_lechones),
      peso_total_kg: v.peso_total_kg ? String(v.peso_total_kg) : null,
      peso_promedio_kg: v.peso_promedio_kg ? String(v.peso_promedio_kg) : null,
      observaciones: v.observaciones?.trim() || null,
    };

    this.service.create(payload).subscribe({
      next: () => { this.saving.set(false); this.dialogRef.close(true); },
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
