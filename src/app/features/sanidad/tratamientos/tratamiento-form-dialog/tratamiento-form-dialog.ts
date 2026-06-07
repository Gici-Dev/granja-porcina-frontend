import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatNativeDateModule } from '@angular/material/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';

import { Tratamiento, TratamientoInput } from '../../../../shared/models/sanidad.models';
import {
  MOTIVO_TRATAMIENTO_OPTIONS, MotivoTratamiento,
  TIPO_TRATAMIENTO_OPTIONS, TipoTratamiento,
} from '../../../../shared/models/sanidad-enums';
import { Farmaco } from '../../../../shared/models/farmaco.model';
import { VIA_ADMINISTRACION_OPTIONS, ViaAdministracion } from '../../../../shared/models/via-administracion.enum';
import { Lote } from '../../../../shared/models/lote.model';
import { Cerda } from '../../../../shared/models/cerda.model';
import { FarmacoService } from '../../services/farmaco.service';
import { LoteService } from '../../../lotes/services/lote.service';
import { CerdaService } from '../../../reproduccion/services/cerda.service';
import { TratamientoService } from '../../services/tratamiento.service';

@Component({
  selector: 'app-tratamiento-form-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule,
    MatSelectModule, MatRadioModule, MatButtonModule, MatProgressSpinnerModule,
    MatDatepickerModule, MatNativeDateModule,
  ],
  templateUrl: './tratamiento-form-dialog.html',
  styleUrl: './tratamiento-form-dialog.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TratamientoFormDialog {
  private readonly fb = inject(FormBuilder);
  private readonly farmacoService = inject(FarmacoService);
  private readonly loteService = inject(LoteService);
  private readonly cerdaService = inject(CerdaService);
  private readonly service = inject(TratamientoService);
  private readonly dialogRef = inject(MatDialogRef<TratamientoFormDialog, Tratamiento>);

  readonly saving = signal<boolean>(false);
  readonly serverError = signal<string>('');
  readonly farmacos = signal<Farmaco[]>([]);
  readonly lotes = signal<Lote[]>([]);
  readonly cerdas = signal<Cerda[]>([]);
  readonly destino = signal<'lote' | 'cerda'>('lote');

  readonly tipoOpciones = TIPO_TRATAMIENTO_OPTIONS;
  readonly motivoOpciones = MOTIVO_TRATAMIENTO_OPTIONS;
  readonly viaOpciones = VIA_ADMINISTRACION_OPTIONS;

  readonly form = this.fb.nonNullable.group({
    tipo: [TipoTratamiento.Grupal, [Validators.required]],
    motivo: [MotivoTratamiento.Profilaxis, [Validators.required]],
    farmaco: [0, [Validators.required, Validators.min(1)]],
    lote: [null as number | null],
    cerda: [null as number | null],
    fecha: [new Date(), [Validators.required]],
    n_animales: [1, [Validators.required, Validators.min(1)]],
    dosis_por_animal: ['', [Validators.required]],
    via: [ViaAdministracion.Intramuscular, [Validators.required]],
    diagnostico: [''],
    observaciones: [''],
  });

  constructor() {
    this.farmacoService.list(undefined, 'codigo').subscribe({
      next: (data) => this.farmacos.set(data.filter((f) => f.activo)),
    });
    this.loteService.list({ ordering: '-fecha_ingreso' }).subscribe({
      next: (data) => this.lotes.set(data),
    });
    this.cerdaService.list({ activa: true, ordering: 'chapeta' }).subscribe({
      next: (data) => this.cerdas.set(data),
    });
  }

  cambiarDestino(d: 'lote' | 'cerda'): void {
    this.destino.set(d);
    if (d === 'lote') this.form.controls.cerda.setValue(null);
    else this.form.controls.lote.setValue(null);
  }

  farmacoSeleccionado(): Farmaco | undefined {
    return this.farmacos().find((f) => f.id_farmaco === this.form.controls.farmaco.value);
  }

  dosisTotal(): string {
    const d = Number(this.form.controls.dosis_por_animal.value) || 0;
    const n = Number(this.form.controls.n_animales.value) || 0;
    const f = this.farmacoSeleccionado();
    return `${(d * n).toFixed(3)} ${f?.unidad ?? ''}`;
  }

  retiroDias(): number {
    return this.farmacoSeleccionado()?.periodo_retiro_dias ?? 0;
  }

  private toIsoDate(d: Date): string {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  guardar(): void {
    if (this.form.invalid || this.saving()) return;
    const v = this.form.getRawValue();
    if (this.destino() === 'lote' && !v.lote) {
      this.serverError.set('Selecciona un lote');
      return;
    }
    if (this.destino() === 'cerda' && !v.cerda) {
      this.serverError.set('Selecciona una cerda');
      return;
    }
    this.saving.set(true);
    this.serverError.set('');

    const payload: TratamientoInput = {
      tipo: v.tipo,
      motivo: v.motivo,
      farmaco: v.farmaco,
      lote: this.destino() === 'lote' ? v.lote : null,
      cerda: this.destino() === 'cerda' ? v.cerda : null,
      fecha: this.toIsoDate(v.fecha),
      n_animales: Number(v.n_animales),
      dosis_por_animal: String(v.dosis_por_animal),
      via: v.via,
      diagnostico: v.diagnostico?.trim() || null,
      observaciones: v.observaciones?.trim() || null,
    };

    this.service.create(payload).subscribe({
      next: (t) => { this.saving.set(false); this.dialogRef.close(t); },
      error: (err) => {
        this.saving.set(false);
        const errors = err?.error;
        if (typeof errors === 'object' && errors !== null) {
          const first = Object.values(errors)[0];
          this.serverError.set(Array.isArray(first) ? String(first[0]) : String(first));
        } else { this.serverError.set('No se pudo registrar el tratamiento'); }
      },
    });
  }
}
