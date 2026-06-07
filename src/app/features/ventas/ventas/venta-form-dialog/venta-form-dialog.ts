import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatNativeDateModule } from '@angular/material/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';

import { ESTADO_VENTA_OPTIONS, EstadoVenta, Venta, VentaInput } from '../../../../shared/models/venta.model';
import { Cliente } from '../../../../shared/models/cliente.model';
import { Lote } from '../../../../shared/models/lote.model';
import { ClienteService } from '../../services/cliente.service';
import { LoteService } from '../../../lotes/services/lote.service';
import { VentaService } from '../../services/venta.service';

@Component({
  selector: 'app-venta-form-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule,
    MatSelectModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule,
    MatDatepickerModule, MatNativeDateModule,
  ],
  templateUrl: './venta-form-dialog.html',
  styleUrl: './venta-form-dialog.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VentaFormDialog {
  private readonly fb = inject(FormBuilder);
  private readonly clienteService = inject(ClienteService);
  private readonly loteService = inject(LoteService);
  private readonly service = inject(VentaService);
  private readonly dialogRef = inject(MatDialogRef<VentaFormDialog, Venta>);

  readonly saving = signal<boolean>(false);
  readonly serverError = signal<string>('');
  readonly clientes = signal<Cliente[]>([]);
  readonly lotes = signal<Lote[]>([]);
  readonly estadoOpciones = ESTADO_VENTA_OPTIONS;

  readonly form = this.fb.nonNullable.group({
    folio: ['', [Validators.required, Validators.maxLength(30)]],
    cliente: [0, [Validators.required, Validators.min(1)]],
    fecha: [new Date(), [Validators.required]],
    estado: [EstadoVenta.Confirmada, [Validators.required]],
    destino: [''],
    precio_kg_crc: ['', [Validators.required]],
    descuentos_crc: ['0'],
    impuestos_crc: ['0'],
    observaciones: [''],
    detalles: this.fb.array([this.crearDetalle()]),
  });

  get detalles(): FormArray { return this.form.get('detalles') as FormArray; }

  private crearDetalle(): FormGroup {
    return this.fb.nonNullable.group({
      lote_id: [0, [Validators.required, Validators.min(1)]],
      n_animales: [1, [Validators.required, Validators.min(1)]],
      peso_total_kg: ['', [Validators.required]],
    });
  }

  constructor() {
    this.clienteService.list().subscribe({ next: (d) => this.clientes.set(d.filter((c) => c.activo)) });
    this.loteService.list({ ordering: '-fecha_ingreso' }).subscribe({ next: (d) => this.lotes.set(d) });
  }

  agregarLote(): void { this.detalles.push(this.crearDetalle()); }
  quitarLote(i: number): void { this.detalles.removeAt(i); }

  totalAnimales(): number {
    return this.detalles.controls.reduce((acc, d) => acc + (Number(d.get('n_animales')?.value) || 0), 0);
  }

  totalPeso(): number {
    return this.detalles.controls.reduce((acc, d) => acc + (Number(d.get('peso_total_kg')?.value) || 0), 0);
  }

  subtotal(): number {
    const precio = Number(this.form.controls.precio_kg_crc.value) || 0;
    return this.totalPeso() * precio;
  }

  total(): number {
    return this.subtotal() - (Number(this.form.controls.descuentos_crc.value) || 0)
      + (Number(this.form.controls.impuestos_crc.value) || 0);
  }

  formatoCRC(v: number): string {
    return new Intl.NumberFormat('es-CR', { style: 'currency', currency: 'CRC', maximumFractionDigits: 0 }).format(v);
  }

  private toIso(d: Date): string {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  guardar(): void {
    if (this.form.invalid || this.saving()) return;
    this.saving.set(true);
    this.serverError.set('');

    const v = this.form.getRawValue();
    const payload: VentaInput = {
      folio: v.folio.trim().toUpperCase(),
      cliente: v.cliente,
      fecha: this.toIso(v.fecha),
      estado: v.estado,
      destino: v.destino?.trim() || null,
      precio_kg_crc: String(v.precio_kg_crc),
      descuentos_crc: String(v.descuentos_crc ?? 0),
      impuestos_crc: String(v.impuestos_crc ?? 0),
      observaciones: v.observaciones?.trim() || null,
      detalles: (v.detalles as Array<Record<string, unknown>>).map((d) => ({
        lote_id: Number(d['lote_id']),
        n_animales: Number(d['n_animales']),
        peso_total_kg: String(d['peso_total_kg']),
      })),
    };

    this.service.create(payload).subscribe({
      next: (vt) => { this.saving.set(false); this.dialogRef.close(vt); },
      error: (err) => {
        this.saving.set(false);
        const e = err?.error;
        if (typeof e === 'object' && e !== null) {
          const first = Object.values(e)[0];
          this.serverError.set(Array.isArray(first) ? String(first[0]) : String(first));
        } else { this.serverError.set('No se pudo registrar la venta'); }
      },
    });
  }
}
