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

import { Farmaco } from '../../../../shared/models/farmaco.model';
import { EntradaFarmacoInput, FarmacoService } from '../../services/farmaco.service';

@Component({
  selector: 'app-entrada-farmaco-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule,
    MatSelectModule, MatButtonModule, MatProgressSpinnerModule,
    MatDatepickerModule, MatNativeDateModule,
  ],
  templateUrl: './entrada-farmaco-dialog.html',
  styleUrl: './entrada-farmaco-dialog.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EntradaFarmacoDialog {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(FarmacoService);
  private readonly dialogRef = inject(MatDialogRef<EntradaFarmacoDialog, boolean>);

  readonly saving = signal<boolean>(false);
  readonly serverError = signal<string>('');
  readonly farmacos = signal<Farmaco[]>([]);

  readonly form = this.fb.nonNullable.group({
    farmaco: [0, [Validators.required, Validators.min(1)]],
    cantidad: ['', [Validators.required]],
    costo_unitario: ['', [Validators.required]],
    lote_proveedor: [''],
    fecha_vencimiento: [null as Date | null],
  });

  constructor() {
    this.service.list(undefined, 'codigo').subscribe({
      next: (data) => this.farmacos.set(data.filter((f) => f.activo)),
    });
  }

  costoTotal(): number {
    const c = Number(this.form.controls.cantidad.value) || 0;
    const u = Number(this.form.controls.costo_unitario.value) || 0;
    return c * u;
  }

  formatoCRC(value: number): string {
    return new Intl.NumberFormat('es-CR', { style: 'currency', currency: 'CRC', maximumFractionDigits: 2 }).format(value);
  }

  private toIsoDate(d: Date | null): string | null {
    if (!d) return null;
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  guardar(): void {
    if (this.form.invalid || this.saving()) return;
    this.saving.set(true);
    this.serverError.set('');

    const v = this.form.getRawValue();
    const payload: EntradaFarmacoInput = {
      farmaco: v.farmaco,
      cantidad: String(v.cantidad),
      costo_unitario: String(v.costo_unitario),
      lote_proveedor: v.lote_proveedor?.trim() || null,
      fecha_vencimiento: this.toIsoDate(v.fecha_vencimiento),
    };

    this.service.registrarEntrada(payload).subscribe({
      next: () => { this.saving.set(false); this.dialogRef.close(true); },
      error: (err) => {
        this.saving.set(false);
        const errors = err?.error;
        if (typeof errors === 'object' && errors !== null) {
          const first = Object.values(errors)[0];
          this.serverError.set(Array.isArray(first) ? String(first[0]) : String(first));
        } else { this.serverError.set('No se pudo registrar la entrada'); }
      },
    });
  }
}
