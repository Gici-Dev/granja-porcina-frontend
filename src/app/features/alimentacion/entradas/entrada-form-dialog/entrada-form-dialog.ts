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

import { EntradaAlimento, EntradaAlimentoInput } from '../../../../shared/models/entrada-alimento.model';
import { TipoAlimento } from '../../../../shared/models/tipo-alimento.model';
import { TipoAlimentoService } from '../../services/tipo-alimento.service';
import { EntradaAlimentoService } from '../../services/entrada-alimento.service';

export interface EntradaFormDialogData {
  tipoPreseleccionado?: number;
}

@Component({
  selector: 'app-entrada-form-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule,
    MatSelectModule, MatButtonModule, MatProgressSpinnerModule,
    MatDatepickerModule, MatNativeDateModule,
  ],
  templateUrl: './entrada-form-dialog.html',
  styleUrl: './entrada-form-dialog.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EntradaFormDialog {
  private readonly fb = inject(FormBuilder);
  private readonly tiposService = inject(TipoAlimentoService);
  private readonly entradaService = inject(EntradaAlimentoService);
  private readonly dialogRef = inject(MatDialogRef<EntradaFormDialog, EntradaAlimento>);
  protected readonly data = inject<EntradaFormDialogData>(MAT_DIALOG_DATA);

  readonly saving = signal<boolean>(false);
  readonly serverError = signal<string>('');
  readonly tipos = signal<TipoAlimento[]>([]);

  readonly form = this.fb.nonNullable.group({
    tipo_alimento: [this.data?.tipoPreseleccionado ?? 0, [Validators.required, Validators.min(1)]],
    proveedor: ['', [Validators.required, Validators.maxLength(120)]],
    numero_factura: [''],
    fecha: [new Date(), [Validators.required]],
    cantidad_kg: ['', [Validators.required]],
    costo_unitario_kg: ['', [Validators.required]],
    lote_proveedor: [''],
    fecha_vencimiento: [null as Date | null],
    observaciones: [''],
  });

  readonly costoTotal = signal<number>(0);

  constructor() {
    this.tiposService.list(undefined, 'codigo').subscribe({
      next: (data) => this.tipos.set(data.filter((t) => t.activo)),
    });
    this.form.valueChanges.subscribe(() => {
      const cant = Number(this.form.controls.cantidad_kg.value) || 0;
      const costo = Number(this.form.controls.costo_unitario_kg.value) || 0;
      this.costoTotal.set(cant * costo);
    });
  }

  private toIsoDate(d: Date | null | undefined): string | null {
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
    const fechaIso = this.toIsoDate(v.fecha);
    if (!fechaIso) { this.saving.set(false); this.serverError.set('Fecha requerida'); return; }

    const payload: EntradaAlimentoInput = {
      tipo_alimento: v.tipo_alimento,
      proveedor: v.proveedor.trim(),
      numero_factura: v.numero_factura?.trim() || null,
      fecha: fechaIso,
      cantidad_kg: String(v.cantidad_kg),
      costo_unitario_kg: String(v.costo_unitario_kg),
      costo_total_crc: String(this.costoTotal()),
      lote_proveedor: v.lote_proveedor?.trim() || null,
      fecha_vencimiento: this.toIsoDate(v.fecha_vencimiento),
      observaciones: v.observaciones?.trim() || null,
    };

    this.entradaService.create(payload).subscribe({
      next: (entrada) => { this.saving.set(false); this.dialogRef.close(entrada); },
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

  formatoCRC(value: number): string {
    return new Intl.NumberFormat('es-CR', { style: 'currency', currency: 'CRC', maximumFractionDigits: 2 }).format(value);
  }
}
