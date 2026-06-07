import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { startWith } from 'rxjs';

import { Camada } from '../../../../shared/models/camada.model';
import { ESTADO_CAMADA_COLOR, ESTADO_CAMADA_LABEL, ESTADO_CAMADA_OPTIONS, EstadoCamada } from '../../../../shared/models/estado-camada.enum';
import { CALIFICACION_CERDA_COLOR, CALIFICACION_CERDA_LABEL } from '../../../../shared/models/calificacion-cerda.enum';
import { CerdaService } from '../../../reproduccion/services/cerda.service';
import { CamadaService } from '../../services/camada.service';
import { CamadaDetailDialog, CamadaDetailDialogData } from '../camada-detail-dialog/camada-detail-dialog';

@Component({
  selector: 'app-camadas-list',
  standalone: true,
  imports: [
    DatePipe, ReactiveFormsModule, MatTableModule, MatButtonModule, MatIconModule,
    MatFormFieldModule, MatSelectModule, MatProgressSpinnerModule,
    MatDialogModule, MatTooltipModule,
  ],
  templateUrl: './camadas-list.html',
  styleUrl: './camadas-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CamadasList {
  private readonly service = inject(CamadaService);
  private readonly cerdaService = inject(CerdaService);
  private readonly dialog = inject(MatDialog);
  private readonly snack = inject(MatSnackBar);

  readonly items = signal<Camada[]>([]);
  readonly cerdaMap = signal<Map<number, string>>(new Map());
  readonly loading = signal<boolean>(false);

  readonly estadoCtrl = new FormControl<EstadoCamada | ''>('', { nonNullable: true });

  readonly columns = ['codigo', 'cerda', 'fecha_nac', 'estado', 'iniciales', 'actuales', 'destetados', 'gmd', 'calif'];
  readonly estadoOpciones = ESTADO_CAMADA_OPTIONS;

  constructor() {
    this.cerdaService.list({ ordering: 'chapeta' }).subscribe({
      next: (data) => {
        const m = new Map<number, string>();
        for (const c of data) m.set(c.id_cerda, c.chapeta);
        this.cerdaMap.set(m);
      },
    });

    this.estadoCtrl.valueChanges.pipe(startWith('' as EstadoCamada | '')).subscribe((estado) => {
      this.cargar({ estado: estado || undefined });
    });
  }

  cerdaChapeta(c: Camada): string { return this.cerdaMap().get(c.cerda) ?? `#${c.cerda}`; }
  estadoLabel(c: Camada): string { return ESTADO_CAMADA_LABEL[c.estado]; }
  estadoColor(c: Camada): { bg: string; text: string } { return ESTADO_CAMADA_COLOR[c.estado]; }
  califLabel(c: Camada): string { return CALIFICACION_CERDA_LABEL[c.calificacion_cerda]; }
  califColor(c: Camada): { bg: string; text: string } { return CALIFICACION_CERDA_COLOR[c.calificacion_cerda]; }

  cargar(filters: { estado?: EstadoCamada }): void {
    this.loading.set(true);
    this.service.list(filters).subscribe({
      next: (data) => { this.items.set(data); this.loading.set(false); },
      error: () => { this.loading.set(false); this.snack.open('Error al cargar camadas', 'Cerrar', { duration: 3000 }); },
    });
  }

  abrirDetalle(c: Camada): void {
    const ref = this.dialog.open<CamadaDetailDialog, CamadaDetailDialogData, boolean>(
      CamadaDetailDialog, { width: '900px', maxHeight: '90vh', data: { camada: c } },
    );
    ref.afterClosed().subscribe((cambio) => {
      if (cambio) this.cargar({ estado: this.estadoCtrl.value || undefined });
    });
  }
}
