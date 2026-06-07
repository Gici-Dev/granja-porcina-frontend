import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';

import { EntradaAlimento } from '../../../../shared/models/entrada-alimento.model';
import { EntradaAlimentoService } from '../../services/entrada-alimento.service';
import { EntradaFormDialog, EntradaFormDialogData } from '../entrada-form-dialog/entrada-form-dialog';

@Component({
  selector: 'app-entradas-list',
  standalone: true,
  imports: [
    DatePipe, MatTableModule, MatButtonModule, MatIconModule,
    MatProgressSpinnerModule, MatDialogModule, MatTooltipModule,
  ],
  templateUrl: './entradas-list.html',
  styleUrl: './entradas-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EntradasList {
  private readonly service = inject(EntradaAlimentoService);
  private readonly dialog = inject(MatDialog);
  private readonly snack = inject(MatSnackBar);

  readonly items = signal<EntradaAlimento[]>([]);
  readonly loading = signal<boolean>(false);
  readonly columns = ['fecha', 'tipo', 'proveedor', 'factura', 'cantidad', 'costo_unit', 'costo_total'];

  constructor() {
    this.cargar();
  }

  cargar(): void {
    this.loading.set(true);
    this.service.list().subscribe({
      next: (data) => { this.items.set(data); this.loading.set(false); },
      error: () => { this.loading.set(false); this.snack.open('Error al cargar entradas', 'Cerrar', { duration: 3000 }); },
    });
  }

  abrirCrear(): void {
    const ref = this.dialog.open<EntradaFormDialog, EntradaFormDialogData, EntradaAlimento>(
      EntradaFormDialog,
      { width: '720px', data: {} },
    );
    ref.afterClosed().subscribe((r) => {
      if (r) { this.snack.open('Entrada registrada — inventario actualizado', 'Cerrar', { duration: 2500 }); this.cargar(); }
    });
  }

  formatoCRC(value: string | number): string {
    return new Intl.NumberFormat('es-CR', { style: 'currency', currency: 'CRC', maximumFractionDigits: 2 }).format(Number(value));
  }
}
