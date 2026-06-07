import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { MatTabsModule } from '@angular/material/tabs';
import { forkJoin } from 'rxjs';

import { Cerda } from '../../../../shared/models/cerda.model';
import { HistorialReproductivo, ProlificidadCerda } from '../../../../shared/models/historial-reproductivo.model';
import { HistorialCerdaService } from '../../services/historial-cerda.service';

export interface CerdaHistorialDialogData {
  cerda: Cerda;
}

@Component({
  selector: 'app-cerda-historial-dialog',
  standalone: true,
  imports: [
    DatePipe, MatTabsModule, MatTableModule, MatButtonModule, MatIconModule,
    MatProgressSpinnerModule, MatDialogModule,
  ],
  templateUrl: './cerda-historial-dialog.html',
  styleUrl: './cerda-historial-dialog.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CerdaHistorialDialog {
  private readonly service = inject(HistorialCerdaService);
  protected readonly data = inject<CerdaHistorialDialogData>(MAT_DIALOG_DATA);

  readonly historial = signal<HistorialReproductivo | null>(null);
  readonly prolificidad = signal<ProlificidadCerda | null>(null);
  readonly loading = signal<boolean>(false);

  readonly columnsPartos = ['fecha', 'lnv', 'nm', 'momias'];

  constructor() { this.cargar(); }

  cargar(): void {
    this.loading.set(true);
    forkJoin({
      hist: this.service.historial(this.data.cerda.id_cerda),
      prol: this.service.prolificidad(this.data.cerda.id_cerda),
    }).subscribe({
      next: ({ hist, prol }) => {
        this.historial.set(hist);
        this.prolificidad.set(prol);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  tipoColor(tipo: string): string {
    switch (tipo) {
      case 'SERVICIO': return 'bg-purple-100 text-purple-800';
      case 'CONFIRMACION': return 'bg-blue-100 text-blue-800';
      case 'PARTO': return 'bg-pink-100 text-pink-800';
      case 'CONDICION_CORPORAL': return 'bg-amber-100 text-amber-800';
      case 'BAJA': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-700';
    }
  }

  tipoIcon(tipo: string): string {
    switch (tipo) {
      case 'SERVICIO': return 'refresh';
      case 'CONFIRMACION': return 'verified';
      case 'PARTO': return 'child_care';
      case 'CONDICION_CORPORAL': return 'monitor_weight';
      case 'BAJA': return 'heart_broken';
      default: return 'event';
    }
  }

  tendenciaColor(t: string | null): string {
    if (t === 'MEJORA') return 'text-green-700';
    if (t === 'DECLIVE') return 'text-red-700';
    return 'text-gray-700';
  }

  tendenciaIcon(t: string | null): string {
    if (t === 'MEJORA') return 'trending_up';
    if (t === 'DECLIVE') return 'trending_down';
    return 'trending_flat';
  }
}
