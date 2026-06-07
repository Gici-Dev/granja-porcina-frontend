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
import { MatSelectModule } from '@angular/material/select';

import { BajaCerdaInput, Cerda } from '../../../../shared/models/cerda.model';
import { CausaBaja } from '../../../../shared/models/causa-baja.model';
import { CausaBajaService } from '../../../catalogos/services/causa-baja.service';
import { CerdaService } from '../../services/cerda.service';

export interface BajaCerdaDialogData {
  cerda: Cerda;
}

@Component({
  selector: 'app-baja-cerda-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule,
    MatSelectModule, MatButtonModule, MatProgressSpinnerModule, MatIconModule,
    MatDatepickerModule, MatNativeDateModule,
  ],
  templateUrl: './baja-cerda-dialog.html',
  styleUrl: './baja-cerda-dialog.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BajaCerdaDialog {
  private readonly fb = inject(FormBuilder);
  private readonly causasService = inject(CausaBajaService);
  private readonly service = inject(CerdaService);
  private readonly dialogRef = inject(MatDialogRef<BajaCerdaDialog, Cerda>);
  protected readonly data = inject<BajaCerdaDialogData>(MAT_DIALOG_DATA);

  readonly saving = signal<boolean>(false);
  readonly serverError = signal<string>('');
  readonly causas = signal<CausaBaja[]>([]);

  readonly form = this.fb.nonNullable.group({
    id_causa_baja: [0, [Validators.required, Validators.min(1)]],
    fecha_baja: [new Date(), [Validators.required]],
    motivo_baja: ['', [Validators.maxLength(500)]],
  });

  constructor() {
    this.causasService.list(undefined, 'descripcion').subscribe({
      next: (data) => this.causas.set(data.filter((c) => c.activa)),
    });
  }

  private toIsoDate(d: Date): string {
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
    const payload: BajaCerdaInput = {
      id_causa_baja: v.id_causa_baja,
      fecha_baja: this.toIsoDate(v.fecha_baja),
      motivo_baja: v.motivo_baja?.trim() || undefined,
    };

    this.service.baja(this.data.cerda.id_cerda, payload).subscribe({
      next: (c) => { this.saving.set(false); this.dialogRef.close(c); },
      error: (err) => {
        this.saving.set(false);
        const errors = err?.error;
        if (typeof errors === 'object' && errors !== null) {
          const first = Object.values(errors)[0];
          this.serverError.set(Array.isArray(first) ? String(first[0]) : String(first));
        } else { this.serverError.set('No se pudo dar de baja'); }
      },
    });
  }
}
