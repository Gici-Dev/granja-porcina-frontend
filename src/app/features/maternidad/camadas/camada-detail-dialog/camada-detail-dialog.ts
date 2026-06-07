import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTooltipModule } from '@angular/material/tooltip';
import { forkJoin } from 'rxjs';

import { Camada } from '../../../../shared/models/camada.model';
import { Lechon } from '../../../../shared/models/lechon.model';
import { PesajeCamada } from '../../../../shared/models/pesaje-camada.model';
import { ESTADO_CAMADA_COLOR, ESTADO_CAMADA_LABEL } from '../../../../shared/models/estado-camada.enum';
import { SEXO_LABEL } from '../../../../shared/models/sexo.enum';
import { TIPO_PESAJE_CAMADA_LABEL } from '../../../../shared/models/tipo-pesaje-camada.enum';
import { CamadaService } from '../../services/camada.service';
import { LechonService } from '../../services/lechon.service';
import { PesajeCamadaService } from '../../services/pesaje-camada.service';
import { BajaLechonesDialog, BajaLechonesDialogData } from '../baja-lechones-dialog/baja-lechones-dialog';
import { PesajeCamadaDialog, PesajeCamadaDialogData } from '../pesaje-camada-dialog/pesaje-camada-dialog';

export interface CamadaDetailDialogData {
  camada: Camada;
}

@Component({
  selector: 'app-camada-detail-dialog',
  standalone: true,
  imports: [
    DatePipe, MatTabsModule, MatTableModule, MatButtonModule, MatIconModule,
    MatProgressSpinnerModule, MatDialogModule, MatTooltipModule,
  ],
  templateUrl: './camada-detail-dialog.html',
  styleUrl: './camada-detail-dialog.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CamadaDetailDialog {
  private readonly camadaService = inject(CamadaService);
  private readonly lechonService = inject(LechonService);
  private readonly pesajeService = inject(PesajeCamadaService);
  private readonly dialog = inject(MatDialog);
  private readonly dialogRef = inject(MatDialogRef<CamadaDetailDialog, boolean>);
  protected readonly data = inject<CamadaDetailDialogData>(MAT_DIALOG_DATA);

  readonly camada = signal<Camada>(this.data.camada);
  readonly lechones = signal<Lechon[]>([]);
  readonly pesajes = signal<PesajeCamada[]>([]);
  readonly loading = signal<boolean>(false);
  readonly cambios = signal<boolean>(false);

  readonly columnsLechones = ['identificador', 'sexo', 'peso_nacer', 'peso_destete', 'castrado', 'vivo'];
  readonly columnsPesajes = ['fecha', 'tipo', 'n_lechones', 'peso_total', 'peso_promedio'];

  constructor() { this.recargar(); }

  estadoLabel(): string { return ESTADO_CAMADA_LABEL[this.camada().estado]; }
  estadoColor(): { bg: string; text: string } { return ESTADO_CAMADA_COLOR[this.camada().estado]; }

  sexoLabel(l: Lechon): string { return l.sexo ? SEXO_LABEL[l.sexo] : '—'; }
  tipoPesajeLabel(p: PesajeCamada): string { return TIPO_PESAJE_CAMADA_LABEL[p.tipo]; }

  recargar(): void {
    this.loading.set(true);
    forkJoin({
      camada: this.camadaService.getById(this.camada().id_camada),
      lechones: this.lechonService.list(this.camada().id_camada),
      pesajes: this.pesajeService.list(this.camada().id_camada),
    }).subscribe({
      next: ({ camada, lechones, pesajes }) => {
        this.camada.set(camada);
        this.lechones.set(lechones);
        this.pesajes.set(pesajes);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  abrirBajaLechones(): void {
    const ref = this.dialog.open<BajaLechonesDialog, BajaLechonesDialogData, boolean>(
      BajaLechonesDialog, { width: '560px', data: { camada: this.camada(), lechones: this.lechones() } },
    );
    ref.afterClosed().subscribe((ok) => {
      if (ok) { this.cambios.set(true); this.recargar(); }
    });
  }

  abrirPesaje(): void {
    const ref = this.dialog.open<PesajeCamadaDialog, PesajeCamadaDialogData, boolean>(
      PesajeCamadaDialog, { width: '560px', data: { camada: this.camada() } },
    );
    ref.afterClosed().subscribe((ok) => {
      if (ok) { this.cambios.set(true); this.recargar(); }
    });
  }

  cerrar(): void { this.dialogRef.close(this.cambios()); }
}
