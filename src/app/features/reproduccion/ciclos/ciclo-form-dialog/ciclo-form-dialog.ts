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

import { Ciclo, CicloInput } from '../../../../shared/models/ciclo.model';
import { Cerda } from '../../../../shared/models/cerda.model';
import { Semental } from '../../../../shared/models/semental.model';
import { ESTADO_CICLO_OPTIONS, EstadoCiclo } from '../../../../shared/models/estado-ciclo.enum';
import { METODO_DETECCION_OPTIONS, MetodoDeteccion } from '../../../../shared/models/metodo-deteccion.enum';
import { METODO_SERVICIO_OPTIONS, MetodoServicio } from '../../../../shared/models/metodo-servicio.enum';
import { CerdaService } from '../../services/cerda.service';
import { SementalService } from '../../services/semental.service';
import { CicloService } from '../../services/ciclo.service';

export interface CicloFormDialogData {
  mode: 'create' | 'edit';
  ciclo?: Ciclo;
}

@Component({
  selector: 'app-ciclo-form-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule,
    MatSelectModule, MatButtonModule, MatProgressSpinnerModule,
    MatDatepickerModule, MatNativeDateModule,
  ],
  templateUrl: './ciclo-form-dialog.html',
  styleUrl: './ciclo-form-dialog.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CicloFormDialog {
  private readonly fb = inject(FormBuilder);
  private readonly cerdaService = inject(CerdaService);
  private readonly sementalService = inject(SementalService);
  private readonly service = inject(CicloService);
  private readonly dialogRef = inject(MatDialogRef<CicloFormDialog, Ciclo>);
  protected readonly data = inject<CicloFormDialogData>(MAT_DIALOG_DATA);

  readonly saving = signal<boolean>(false);
  readonly serverError = signal<string>('');
  readonly esEditar = this.data.mode === 'edit';
  readonly cerdas = signal<Cerda[]>([]);
  readonly sementales = signal<Semental[]>([]);
  readonly estadoOpciones = ESTADO_CICLO_OPTIONS;
  readonly metodoDeteccionOpciones = METODO_DETECCION_OPTIONS;
  readonly metodoServicioOpciones = METODO_SERVICIO_OPTIONS;

  readonly form = this.fb.nonNullable.group({
    cerda: [this.data.ciclo?.cerda ?? 0, [Validators.required, Validators.min(1)]],
    fecha_celo: [
      this.data.ciclo?.fecha_celo ? new Date(this.data.ciclo.fecha_celo) : null as Date | null,
    ],
    metodo_deteccion: [this.data.ciclo?.metodo_deteccion ?? null as MetodoDeteccion | null],
    fecha_servicio: [
      this.data.ciclo?.fecha_servicio ? new Date(this.data.ciclo.fecha_servicio) : new Date(),
      [Validators.required],
    ],
    metodo_servicio: [
      this.data.ciclo?.metodo_servicio ?? MetodoServicio.InseminacionArtificial,
      [Validators.required],
    ],
    dosis_aplicadas: [this.data.ciclo?.dosis_aplicadas ?? null as number | null],
    semental: [this.data.ciclo?.semental ?? null as number | null],
    observaciones: [this.data.ciclo?.observaciones ?? ''],
  });

  constructor() {
    this.cerdaService.list({ activa: true, ordering: 'chapeta' }).subscribe({
      next: (data) => this.cerdas.set(data),
    });
    this.sementalService.list(undefined, 'chapeta').subscribe({
      next: (data) => this.sementales.set(data.filter((s) => s.activo)),
    });
  }

  private toIsoDate(d: Date | null): string | null {
    if (!d) return null;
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
    const fechaServ = this.toIsoDate(v.fecha_servicio);
    if (!fechaServ) { this.saving.set(false); this.serverError.set('Fecha de servicio requerida'); return; }

    const payload: CicloInput = {
      cerda: v.cerda,
      fecha_celo: this.toIsoDate(v.fecha_celo),
      metodo_deteccion: v.metodo_deteccion,
      fecha_servicio: fechaServ,
      metodo_servicio: v.metodo_servicio,
      dosis_aplicadas: v.dosis_aplicadas ?? null,
      semental: v.semental,
      observaciones: v.observaciones?.trim() || null,
    };

    const obs = this.esEditar && this.data.ciclo
      ? this.service.update(this.data.ciclo.id_ciclo, payload)
      : this.service.create(payload);

    obs.subscribe({
      next: (c) => { this.saving.set(false); this.dialogRef.close(c); },
      error: (err) => {
        this.saving.set(false);
        const errors = err?.error;
        if (typeof errors === 'object' && errors !== null) {
          const first = Object.values(errors)[0];
          this.serverError.set(Array.isArray(first) ? String(first[0]) : String(first));
        } else { this.serverError.set('No se pudo guardar el ciclo'); }
      },
    });
  }
}
