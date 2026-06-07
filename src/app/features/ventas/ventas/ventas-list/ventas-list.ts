import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';

import { ESTADO_VENTA_COLOR, ESTADO_VENTA_LABEL, Venta } from '../../../../shared/models/venta.model';
import { VentaService } from '../../services/venta.service';
import { VentaFormDialog } from '../venta-form-dialog/venta-form-dialog';

@Component({
  selector: 'app-ventas-list',
  standalone: true,
  imports: [
    DatePipe, MatTableModule, MatButtonModule, MatIconModule,
    MatProgressSpinnerModule, MatDialogModule,
  ],
  templateUrl: './ventas-list.html',
  styleUrl: './ventas-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VentasList {
  private readonly service = inject(VentaService);
  private readonly dialog = inject(MatDialog);
  private readonly snack = inject(MatSnackBar);

  readonly items = signal<Venta[]>([]);
  readonly loading = signal<boolean>(false);
  readonly columns = ['fecha', 'folio', 'cliente', 'estado', 'animales', 'peso', 'precio', 'total'];

  constructor() { this.cargar(); }

  estadoLabel(v: Venta): string { return ESTADO_VENTA_LABEL[v.estado]; }
  estadoColor(v: Venta): { bg: string; text: string } { return ESTADO_VENTA_COLOR[v.estado]; }

  formatoCRC(v: string): string {
    return new Intl.NumberFormat('es-CR', { style: 'currency', currency: 'CRC', maximumFractionDigits: 0 }).format(Number(v));
  }

  cargar(): void {
    this.loading.set(true);
    this.service.list().subscribe({
      next: (data) => { this.items.set(data); this.loading.set(false); },
      error: () => { this.loading.set(false); this.snack.open('Error al cargar ventas', 'Cerrar', { duration: 3000 }); },
    });
  }

  abrirCrear(): void {
    const ref = this.dialog.open<VentaFormDialog, void, Venta>(VentaFormDialog, { width: '880px', maxHeight: '90vh' });
    ref.afterClosed().subscribe((r) => {
      if (r) { this.snack.open(`Venta ${r.folio} registrada · ${this.formatoCRC(r.total_crc)}`, 'Cerrar', { duration: 4000 }); this.cargar(); }
    });
  }
}
