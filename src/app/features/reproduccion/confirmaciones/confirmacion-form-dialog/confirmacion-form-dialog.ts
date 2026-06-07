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

import { Confirmacion, ConfirmacionInput } from '../../../../shared/models/confirmacion.model';
import { Ciclo } from '../../../../shared/models/ciclo.model';
import { METODO_CONFIRMACION_OPTIONS, MetodoConfirmacion } from '../../../../shared/models/metodo-confirmacion.enum';
import { RESULTADO_CONFIRMACION_OPTIONS, ResultadoConfirmacion } from '../../../../shared/models/resultado-confirmacion.enum';
import { EstadoCiclo } from '../../../../shared/models/estado-ciclo.enum';
import { CicloService } from '../../services/ciclo.service';
import { ConfirmacionService } from '../../services/confirmacion.service';

@Component({
  selector: 'app-confirmacion-form-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule,
    MatSelectModule, MatButtonModule, MatProgressSpinnerModule,
    MatDatepickerModule, MatNativeDateModule,
  ],
  templateUrl: './confirmacion-form-dialog.html',
  styleUrl: './confirmacion-form-dialog.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConfirmacionFormDialog {
  private readonly fb = inject(FormBuilder);
  private readonly cicloService = inject(CicloService);
  private readonly service = inject(ConfirmacionService);
  private readonly dialogRef = inject(MatDialogRef<ConfirmacionFormDialog, Confirmacion>);

  readonly saving = signal<boolean>(false);
  readonly serverError = signal<string>('');
  readonly ciclos = signal<Ciclo[]>([]);
  readonly metodoOpciones = METODO_CONFIRMACION_OPTIONS;
  readonly resultadoOpciones = RESULTADO_CONFIRMACION_OPTIONS;

  readonly form = this.fb.nonNullable.group({
    ciclo: [0, [Validators.required, Validators.min(1)]],
    fecha: [new Date(), [Validators.required]],
    metodo: [MetodoConfirmacion.Ecografia, [Validators.required]],
    resultado: [ResultadoConfirmacion.Positivo, [Validators.required]],
    dia_postservicio: [null as number | null],
    observaciones: [''],
  });

  constructor() {
    this.cicloService.list({
      ordering: '-fecha_servicio',
      estado: EstadoCiclo.Servida,
    }).subscribe({ next: (data) => this.ciclos.set(data) });
  }

  private toIsoDate(d: Date): string {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  cicloLabel(c: Ciclo): string {
    const chap = c.cerda_detalle?.chapeta ?? `Cerda #${c.cerda}`;
    return `${chap} — servida ${c.fecha_servicio}`;
  }

  guardar(): void {
    if (this.form.invalid || this.saving()) return;
    this.saving.set(true);
    this.serverError.set('');

    const v = this.form.getRawValue();
    const payload: ConfirmacionInput = {
      ciclo: v.ciclo,
      fecha: this.toIsoDate(v.fecha),
      metodo: v.metodo,
      resultado: v.resultado,
      dia_postservicio: v.dia_postservicio,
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
        } else { this.serverError.set('No se pudo registrar la confirmación'); }
      },
    });
  }
}
