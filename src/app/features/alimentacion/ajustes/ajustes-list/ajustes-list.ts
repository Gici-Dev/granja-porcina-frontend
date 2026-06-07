import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';

import { AjusteInventario } from '../../../../shared/models/ajuste-inventario.model';
import { MOTIVO_AJUSTE_LABEL } from '../../../../shared/models/motivo-ajuste.enum';
import { AjusteInventarioService } from '../../services/ajuste-inventario.service';
import { AjusteFormDialog } from '../ajuste-form-dialog/ajuste-form-dialog';

@Component({
  selector: 'app-ajustes-list',
  standalone: true,
  imports: [
    DatePipe, MatTableModule, MatButtonModule, MatIconModule,
    MatProgressSpinnerModule, MatDialogModule,
  ],
  templateUrl: './ajustes-list.html',
  styleUrl: './ajustes-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AjustesList {
  private readonly service = inject(AjusteInventarioService);
  private readonly dialog = inject(MatDialog);
  private readonly snack = inject(MatSnackBar);

  readonly items = signal<AjusteInventario[]>([]);
  readonly loading = signal<boolean>(false);
  readonly columns = ['fecha', 'tipo', 'motivo', 'delta', 'stock_antes', 'stock_despues', 'observaciones'];

  constructor() {
    this.cargar();
  }

  motivoLabel(item: AjusteInventario): string {
    return MOTIVO_AJUSTE_LABEL[item.motivo] ?? item.motivo;
  }

  esPositivo(item: AjusteInventario): boolean {
    return Number(item.delta_kg) >= 0;
  }

  cargar(): void {
    this.loading.set(true);
    this.service.list().subscribe({
      next: (data) => { this.items.set(data); this.loading.set(false); },
      error: () => { this.loading.set(false); this.snack.open('Error al cargar ajustes', 'Cerrar', { duration: 3000 }); },
    });
  }

  abrirCrear(): void {
    const ref = this.dialog.open<AjusteFormDialog, void, AjusteInventario>(
      AjusteFormDialog,
      { width: '640px' },
    );
    ref.afterClosed().subscribe((r) => {
      if (r) { this.snack.open('Ajuste registrado — inventario actualizado', 'Cerrar', { duration: 2500 }); this.cargar(); }
    });
  }
}
