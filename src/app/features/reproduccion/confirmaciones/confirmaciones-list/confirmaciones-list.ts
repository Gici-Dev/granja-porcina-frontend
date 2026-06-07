import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';

import { Confirmacion } from '../../../../shared/models/confirmacion.model';
import { Ciclo } from '../../../../shared/models/ciclo.model';
import { METODO_CONFIRMACION_LABEL } from '../../../../shared/models/metodo-confirmacion.enum';
import { RESULTADO_CONFIRMACION_COLOR, RESULTADO_CONFIRMACION_LABEL } from '../../../../shared/models/resultado-confirmacion.enum';
import { ConfirmDialog, ConfirmDialogData } from '../../../../shared/components/confirm-dialog/confirm-dialog';
import { ConfirmacionService } from '../../services/confirmacion.service';
import { CicloService } from '../../services/ciclo.service';
import { CerdaService } from '../../services/cerda.service';
import { ConfirmacionFormDialog } from '../confirmacion-form-dialog/confirmacion-form-dialog';

@Component({
  selector: 'app-confirmaciones-list',
  standalone: true,
  imports: [
    DatePipe, MatTableModule, MatButtonModule, MatIconModule,
    MatProgressSpinnerModule, MatDialogModule, MatTooltipModule,
  ],
  templateUrl: './confirmaciones-list.html',
  styleUrl: './confirmaciones-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConfirmacionesList {
  private readonly service = inject(ConfirmacionService);
  private readonly cicloService = inject(CicloService);
  private readonly cerdaService = inject(CerdaService);
  private readonly dialog = inject(MatDialog);
  private readonly snack = inject(MatSnackBar);

  readonly items = signal<Confirmacion[]>([]);
  readonly loading = signal<boolean>(false);
  readonly cicloMap = signal<Map<number, Ciclo>>(new Map());
  readonly cerdaMap = signal<Map<number, string>>(new Map());
  readonly columns = ['ciclo', 'fecha', 'metodo', 'resultado', 'dia_postservicio', 'acciones'];

  constructor() {
    this.cerdaService.list({ ordering: 'chapeta' }).subscribe({
      next: (data) => {
        const m = new Map<number, string>();
        for (const c of data) m.set(c.id_cerda, c.chapeta);
        this.cerdaMap.set(m);
      },
    });
    this.cicloService.list({ ordering: '-fecha_servicio' }).subscribe({
      next: (data) => {
        const m = new Map<number, Ciclo>();
        for (const c of data) m.set(c.id_ciclo, c);
        this.cicloMap.set(m);
      },
    });
    this.cargar();
  }

  metodoLabel(c: Confirmacion): string { return METODO_CONFIRMACION_LABEL[c.metodo] ?? c.metodo; }
  resultadoLabel(c: Confirmacion): string { return RESULTADO_CONFIRMACION_LABEL[c.resultado] ?? c.resultado; }
  resultadoColor(c: Confirmacion): { bg: string; text: string } { return RESULTADO_CONFIRMACION_COLOR[c.resultado] ?? { bg: 'bg-gray-100', text: 'text-gray-700' }; }
  cicloRef(c: Confirmacion): string {
    const ciclo = this.cicloMap().get(c.ciclo);
    if (!ciclo) return `Ciclo #${c.ciclo}`;
    const chapeta = this.cerdaMap().get(ciclo.cerda) ?? `#${ciclo.cerda}`;
    return `${chapeta} • servida ${ciclo.fecha_servicio}`;
  }

  cargar(): void {
    this.loading.set(true);
    this.service.list().subscribe({
      next: (data) => { this.items.set(data); this.loading.set(false); },
      error: () => { this.loading.set(false); this.snack.open('Error al cargar confirmaciones', 'Cerrar', { duration: 3000 }); },
    });
  }

  abrirCrear(): void {
    const ref = this.dialog.open<ConfirmacionFormDialog, void, Confirmacion>(
      ConfirmacionFormDialog, { width: '640px' },
    );
    ref.afterClosed().subscribe((r) => {
      if (r) { this.snack.open(`Confirmación registrada: ${r.resultado}`, 'Cerrar', { duration: 3000 }); this.cargar(); }
    });
  }

  confirmarEliminar(c: Confirmacion): void {
    const data: ConfirmDialogData = {
      title: 'Eliminar confirmación',
      message: '¿Eliminar este registro de confirmación?',
      confirmText: 'Eliminar', variant: 'danger',
    };
    const ref = this.dialog.open<ConfirmDialog, ConfirmDialogData, boolean>(ConfirmDialog, { width: '420px', data });
    ref.afterClosed().subscribe((ok) => {
      if (ok) {
        this.service.delete(c.id_confirmacion).subscribe({
          next: () => { this.snack.open('Eliminada', 'Cerrar', { duration: 2500 }); this.cargar(); },
          error: () => this.snack.open('No se pudo eliminar', 'Cerrar', { duration: 3000 }),
        });
      }
    });
  }
}
