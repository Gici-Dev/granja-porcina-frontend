import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';

import { LiquidacionLote } from '../../../shared/models/venta.model';
import { Lote } from '../../../shared/models/lote.model';
import { LoteService } from '../../lotes/services/lote.service';
import { VentaService } from '../services/venta.service';

@Component({
  selector: 'app-liquidacion',
  standalone: true,
  imports: [
    DatePipe, ReactiveFormsModule, MatTableModule, MatFormFieldModule, MatSelectModule,
    MatButtonModule, MatIconModule, MatProgressSpinnerModule,
  ],
  templateUrl: './liquidacion.html',
  styleUrl: './liquidacion.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Liquidacion {
  private readonly service = inject(VentaService);
  private readonly loteService = inject(LoteService);

  readonly lotes = signal<Lote[]>([]);
  readonly data = signal<LiquidacionLote | null>(null);
  readonly loading = signal<boolean>(false);

  readonly loteCtrl = new FormControl<number | null>(null);

  readonly columns = ['fecha', 'folio', 'cliente', 'animales', 'peso', 'subtotal'];

  constructor() {
    this.loteService.list({ ordering: '-fecha_ingreso' }).subscribe({ next: (d) => this.lotes.set(d) });
    this.loteCtrl.valueChanges.subscribe((id) => { if (id) this.cargar(id); });
  }

  cargar(loteId: number): void {
    this.loading.set(true);
    this.service.liquidacion(loteId).subscribe({
      next: (r) => { this.data.set(r); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  formatoCRC(v: string | number): string {
    return new Intl.NumberFormat('es-CR', { style: 'currency', currency: 'CRC', maximumFractionDigits: 0 }).format(Number(v));
  }

  utilidadColor(): string {
    const u = Number(this.data()?.utilidad_bruta ?? 0);
    if (u > 0) return 'text-green-700';
    if (u < 0) return 'text-red-700';
    return 'text-gray-700';
  }
}
