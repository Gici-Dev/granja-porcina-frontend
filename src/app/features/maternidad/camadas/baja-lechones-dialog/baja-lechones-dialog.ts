import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatNativeDateModule } from '@angular/material/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';

import { BajaLechonInput, Camada } from '../../../../shared/models/camada.model';
import { Lechon } from '../../../../shared/models/lechon.model';
import { CausaBaja } from '../../../../shared/models/causa-baja.model';
import { CausaBajaService } from '../../../catalogos/services/causa-baja.service';
import { CamadaService } from '../../services/camada.service';

export interface BajaLechonesDialogData {
  camada: Camada;
  lechones: Lechon[];
}

@Component({
  selector: 'app-baja-lechones-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule,
    MatSelectModule, MatRadioModule, MatButtonModule, MatProgressSpinnerModule, MatIconModule,
    MatDatepickerModule, MatNativeDateModule,
  ],
  templateUrl: './baja-lechones-dialog.html',
  styleUrl: './baja-lechones-dialog.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BajaLechonesDialog {
  private readonly fb = inject(FormBuilder);
  private readonly causaService = inject(CausaBajaService);
  private readonly service = inject(CamadaService);
  private readonly dialogRef = inject(MatDialogRef<BajaLechonesDialog, boolean>);
  protected readonly data = inject<BajaLechonesDialogData>(MAT_DIALOG_DATA);

  readonly saving = signal<boolean>(false);
  readonly serverError = signal<string>('');
  readonly causas = signal<CausaBaja[]>([]);
  readonly modo = signal<'individual' | 'grupal'>('grupal');

  readonly lechonesVivos = this.data.lechones.filter((l) => l.vivo);

  readonly form = this.fb.nonNullable.group({
    lechon_id: [null as number | null],
    cantidad: [1, [Validators.required, Validators.min(1)]],
    id_causa_baja: [0, [Validators.required, Validators.min(1)]],
    fecha: [new Date(), [Validators.required]],
    observaciones: [''],
  });

  constructor() {
    this.causaService.list(undefined, 'descripcion').subscribe({
      next: (data) => this.causas.set(data.filter((c) => c.activa)),
    });
  }

  cambiarModo(modo: 'individual' | 'grupal'): void {
    this.modo.set(modo);
    if (modo === 'individual') this.form.controls.cantidad.setValue(1);
    else this.form.controls.lechon_id.setValue(null);
  }

  private toIsoDate(d: Date): string {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  guardar(): void {
    if (this.form.invalid || this.saving()) return;
    this.saving.set(true);
    this.serverError.set('');

    const v = this.form.getRawValue();
    const payload: BajaLechonInput = {
      id_causa_baja: v.id_causa_baja,
      fecha: this.toIsoDate(v.fecha),
      observaciones: v.observaciones?.trim() || null,
    };
    if (this.modo() === 'individual' && v.lechon_id) {
      payload.lechon_id = v.lechon_id;
      payload.cantidad = 1;
    } else {
      payload.cantidad = Number(v.cantidad);
    }

    this.service.bajaLechones(this.data.camada.id_camada, payload).subscribe({
      next: () => { this.saving.set(false); this.dialogRef.close(true); },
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
