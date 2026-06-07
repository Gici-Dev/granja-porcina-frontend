import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatNativeDateModule } from '@angular/material/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';

import { BajaAnimal, BajaAnimalInput } from '../../../../shared/models/sanidad.models';
import { CLASIFICACION_PATOLOGICA_OPTIONS, ClasificacionPatologica } from '../../../../shared/models/sanidad-enums';
import { Cerda } from '../../../../shared/models/cerda.model';
import { Lote } from '../../../../shared/models/lote.model';
import { CerdaService } from '../../../reproduccion/services/cerda.service';
import { LoteService } from '../../../lotes/services/lote.service';
import { BajaAnimalService } from '../../services/baja-animal.service';

@Component({
  selector: 'app-baja-form-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule,
    MatSelectModule, MatButtonModule, MatProgressSpinnerModule, MatIconModule,
    MatDatepickerModule, MatNativeDateModule,
  ],
  templateUrl: './baja-form-dialog.html',
  styleUrl: './baja-form-dialog.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BajaFormDialog {
  private readonly fb = inject(FormBuilder);
  private readonly cerdaService = inject(CerdaService);
  private readonly loteService = inject(LoteService);
  private readonly service = inject(BajaAnimalService);
  private readonly dialogRef = inject(MatDialogRef<BajaFormDialog, BajaAnimal>);

  readonly saving = signal<boolean>(false);
  readonly serverError = signal<string>('');
  readonly cerdas = signal<Cerda[]>([]);
  readonly lotes = signal<Lote[]>([]);
  readonly destino = signal<'lote' | 'cerda'>('lote');

  readonly clasifOpciones = CLASIFICACION_PATOLOGICA_OPTIONS;

  readonly form = this.fb.nonNullable.group({
    lote: [null as number | null],
    cerda: [null as number | null],
    fecha: [new Date(), [Validators.required]],
    n_animales: [1, [Validators.required, Validators.min(1)]],
    clasificacion: [ClasificacionPatologica.Otro, [Validators.required]],
    diagnostico: ['', [Validators.required, Validators.maxLength(200)]],
    peso_promedio_kg: [''],
    accion: [''],
    observaciones: [''],
  });

  constructor() {
    this.cerdaService.list({ activa: true, ordering: 'chapeta' }).subscribe({ next: (d) => this.cerdas.set(d) });
    this.loteService.list({ ordering: '-fecha_ingreso' }).subscribe({ next: (d) => this.lotes.set(d) });
  }

  cambiarDestino(d: 'lote' | 'cerda'): void {
    this.destino.set(d);
    if (d === 'lote') this.form.controls.cerda.setValue(null);
    else this.form.controls.lote.setValue(null);
  }

  private toIsoDate(d: Date): string {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  guardar(): void {
    if (this.form.invalid || this.saving()) return;
    const v = this.form.getRawValue();
    if (this.destino() === 'lote' && !v.lote) { this.serverError.set('Selecciona un lote'); return; }
    if (this.destino() === 'cerda' && !v.cerda) { this.serverError.set('Selecciona una cerda'); return; }
    this.saving.set(true);
    this.serverError.set('');

    const payload: BajaAnimalInput = {
      lote: this.destino() === 'lote' ? v.lote : null,
      cerda: this.destino() === 'cerda' ? v.cerda : null,
      fecha: this.toIsoDate(v.fecha),
      n_animales: Number(v.n_animales),
      clasificacion: v.clasificacion,
      diagnostico: v.diagnostico.trim(),
      peso_promedio_kg: v.peso_promedio_kg ? String(v.peso_promedio_kg) : null,
      accion: v.accion?.trim() || null,
      observaciones: v.observaciones?.trim() || null,
    };

    this.service.create(payload).subscribe({
      next: (b) => { this.saving.set(false); this.dialogRef.close(b); },
      error: (err) => {
        this.saving.set(false);
        const errors = err?.error;
        if (typeof errors === 'object' && errors !== null) {
          const first = Object.values(errors)[0];
          this.serverError.set(Array.isArray(first) ? String(first[0]) : String(first));
        } else { this.serverError.set('No se pudo registrar la baja'); }
      },
    });
  }
}
