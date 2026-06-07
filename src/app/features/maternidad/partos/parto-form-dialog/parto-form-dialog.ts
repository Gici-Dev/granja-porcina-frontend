import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatNativeDateModule } from '@angular/material/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';

import { Parto, PartoInput } from '../../../../shared/models/parto.model';
import { Ciclo } from '../../../../shared/models/ciclo.model';
import { EstadoCiclo } from '../../../../shared/models/estado-ciclo.enum';
import { CicloService } from '../../../reproduccion/services/ciclo.service';
import { CerdaService } from '../../../reproduccion/services/cerda.service';
import { PartoService } from '../../services/parto.service';

@Component({
  selector: 'app-parto-form-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule,
    MatSelectModule, MatCheckboxModule, MatButtonModule, MatProgressSpinnerModule,
    MatDatepickerModule, MatNativeDateModule,
  ],
  templateUrl: './parto-form-dialog.html',
  styleUrl: './parto-form-dialog.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PartoFormDialog {
  private readonly fb = inject(FormBuilder);
  private readonly cicloService = inject(CicloService);
  private readonly cerdaService = inject(CerdaService);
  private readonly service = inject(PartoService);
  private readonly dialogRef = inject(MatDialogRef<PartoFormDialog, Parto>);

  readonly saving = signal<boolean>(false);
  readonly serverError = signal<string>('');
  readonly ciclos = signal<Ciclo[]>([]);
  readonly cerdaMap = signal<Map<number, string>>(new Map());

  readonly form = this.fb.nonNullable.group({
    ciclo: [0, [Validators.required, Validators.min(1)]],
    fecha_inicio: [new Date(), [Validators.required]],
    hora_inicio: [this.horaActual(), [Validators.required]],
    fecha_fin: [null as Date | null],
    hora_fin: [''],
    lechones_nacidos_vivos: [0, [Validators.required, Validators.min(0)]],
    nacidos_muertos: [0, [Validators.min(0)]],
    momias: [0, [Validators.min(0)]],
    peso_promedio_nacer_g: [''],
    placentas_completas: [null as boolean | null],
    temperatura_postparto_c: [''],
    distocia: [false],
    requirio_asistencia: [false],
    intervalo_max_min: [null as number | null],
    observaciones: [''],
  });

  constructor() {
    this.cerdaService.list({ ordering: 'chapeta' }).subscribe({
      next: (data) => {
        const m = new Map<number, string>();
        for (const c of data) m.set(c.id_cerda, c.chapeta);
        this.cerdaMap.set(m);
      },
    });
    this.cicloService.list({ estado: EstadoCiclo.Gestante, ordering: 'fpp' }).subscribe({
      next: (data) => this.ciclos.set(data),
    });
  }

  private horaActual(): string {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  }

  cicloLabel(c: Ciclo): string {
    const chap = this.cerdaMap().get(c.cerda) ?? `#${c.cerda}`;
    return `${chap} — FPP ${c.fpp}`;
  }

  private combinar(fecha: Date, hora: string): string {
    const [h, m] = hora.split(':').map(Number);
    const d = new Date(fecha);
    d.setHours(h, m, 0, 0);
    return d.toISOString();
  }

  guardar(): void {
    if (this.form.invalid || this.saving()) return;
    this.saving.set(true);
    this.serverError.set('');

    const v = this.form.getRawValue();
    const inicio = this.combinar(v.fecha_inicio, v.hora_inicio);
    const fin = v.fecha_fin && v.hora_fin ? this.combinar(v.fecha_fin, v.hora_fin) : null;

    const payload: PartoInput = {
      ciclo: v.ciclo,
      fecha_inicio: inicio,
      fecha_fin: fin,
      lechones_nacidos_vivos: Number(v.lechones_nacidos_vivos),
      nacidos_muertos: Number(v.nacidos_muertos),
      momias: Number(v.momias),
      peso_promedio_nacer_g: v.peso_promedio_nacer_g ? String(v.peso_promedio_nacer_g) : null,
      placentas_completas: v.placentas_completas,
      temperatura_postparto_c: v.temperatura_postparto_c ? String(v.temperatura_postparto_c) : null,
      distocia: v.distocia,
      requirio_asistencia: v.requirio_asistencia,
      intervalo_max_min: v.intervalo_max_min ?? null,
      observaciones: v.observaciones?.trim() || null,
    };

    this.service.create(payload).subscribe({
      next: (p) => { this.saving.set(false); this.dialogRef.close(p); },
      error: (err) => {
        this.saving.set(false);
        const errors = err?.error;
        if (typeof errors === 'object' && errors !== null) {
          const first = Object.values(errors)[0];
          this.serverError.set(Array.isArray(first) ? String(first[0]) : String(first));
        } else { this.serverError.set('No se pudo registrar el parto'); }
      },
    });
  }
}
