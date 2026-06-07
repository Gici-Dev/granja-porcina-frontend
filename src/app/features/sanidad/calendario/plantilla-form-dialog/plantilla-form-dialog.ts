import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';

import { PlantillaCalendario, PlantillaCalendarioInput } from '../../../../shared/models/sanidad.models';
import { ETAPA_CALENDARIO_OPTIONS, EtapaObjetivoCalendario } from '../../../../shared/models/sanidad-enums';
import { VIA_ADMINISTRACION_OPTIONS, ViaAdministracion } from '../../../../shared/models/via-administracion.enum';
import { Farmaco } from '../../../../shared/models/farmaco.model';
import { FarmacoService } from '../../services/farmaco.service';
import { CalendarioSanitarioService } from '../../services/calendario-sanitario.service';

export interface PlantillaFormDialogData {
  mode: 'create' | 'edit';
  plantilla?: PlantillaCalendario;
}

@Component({
  selector: 'app-plantilla-form-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule,
    MatSelectModule, MatCheckboxModule, MatButtonModule, MatProgressSpinnerModule,
  ],
  templateUrl: './plantilla-form-dialog.html',
  styleUrl: './plantilla-form-dialog.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlantillaFormDialog {
  private readonly fb = inject(FormBuilder);
  private readonly farmacoService = inject(FarmacoService);
  private readonly service = inject(CalendarioSanitarioService);
  private readonly dialogRef = inject(MatDialogRef<PlantillaFormDialog, PlantillaCalendario>);
  protected readonly data = inject<PlantillaFormDialogData>(MAT_DIALOG_DATA);

  readonly saving = signal<boolean>(false);
  readonly serverError = signal<string>('');
  readonly esEditar = this.data.mode === 'edit';
  readonly farmacos = signal<Farmaco[]>([]);

  readonly etapaOpciones = ETAPA_CALENDARIO_OPTIONS;
  readonly viaOpciones = VIA_ADMINISTRACION_OPTIONS;

  readonly form = this.fb.nonNullable.group({
    codigo: [this.data.plantilla?.codigo ?? '', [Validators.required, Validators.maxLength(40)]],
    nombre: [this.data.plantilla?.nombre ?? '', [Validators.required, Validators.maxLength(120)]],
    etapa_objetivo: [this.data.plantilla?.etapa_objetivo ?? EtapaObjetivoCalendario.Desarrollo, [Validators.required]],
    farmaco: [this.data.plantilla?.farmaco ?? null as number | null],
    dias_offset: [this.data.plantilla?.dias_offset ?? 0, [Validators.required]],
    via_default: [this.data.plantilla?.via_default ?? null as ViaAdministracion | null],
    dosis_estandar: [this.data.plantilla?.dosis_estandar ?? ''],
    descripcion: [this.data.plantilla?.descripcion ?? ''],
    activa: [this.data.plantilla?.activa ?? true],
  });

  constructor() {
    this.farmacoService.list(undefined, 'codigo').subscribe({
      next: (data) => this.farmacos.set(data.filter((f) => f.activo)),
    });
  }

  guardar(): void {
    if (this.form.invalid || this.saving()) return;
    this.saving.set(true);
    this.serverError.set('');

    const v = this.form.getRawValue();
    const payload: PlantillaCalendarioInput = {
      codigo: v.codigo.trim().toUpperCase(),
      nombre: v.nombre.trim(),
      etapa_objetivo: v.etapa_objetivo,
      farmaco: v.farmaco,
      dias_offset: Number(v.dias_offset),
      via_default: v.via_default,
      dosis_estandar: v.dosis_estandar?.trim() || null,
      descripcion: v.descripcion?.trim() || null,
      activa: v.activa,
    };

    const obs = this.esEditar && this.data.plantilla
      ? this.service.updatePlantilla(this.data.plantilla.id_plantilla, payload)
      : this.service.createPlantilla(payload);

    obs.subscribe({
      next: (p) => { this.saving.set(false); this.dialogRef.close(p); },
      error: (err) => {
        this.saving.set(false);
        const errors = err?.error;
        if (typeof errors === 'object' && errors !== null) {
          const first = Object.values(errors)[0];
          this.serverError.set(Array.isArray(first) ? String(first[0]) : String(first));
        } else { this.serverError.set('No se pudo guardar la plantilla'); }
      },
    });
  }
}
