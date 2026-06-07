import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { forkJoin } from 'rxjs';

import { BajaAnimal } from '../../../../shared/models/sanidad.models';
import { CLASIFICACION_PATOLOGICA_LABEL } from '../../../../shared/models/sanidad-enums';
import { CerdaService } from '../../../reproduccion/services/cerda.service';
import { LoteService } from '../../../lotes/services/lote.service';
import { BajaAnimalService } from '../../services/baja-animal.service';
import { BajaFormDialog } from '../baja-form-dialog/baja-form-dialog';

@Component({
  selector: 'app-bajas-list',
  standalone: true,
  imports: [
    DatePipe, MatTableModule, MatButtonModule, MatIconModule,
    MatProgressSpinnerModule, MatDialogModule,
  ],
  templateUrl: './bajas-list.html',
  styleUrl: './bajas-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BajasList {
  private readonly service = inject(BajaAnimalService);
  private readonly cerdaService = inject(CerdaService);
  private readonly loteService = inject(LoteService);
  private readonly dialog = inject(MatDialog);
  private readonly snack = inject(MatSnackBar);

  readonly items = signal<BajaAnimal[]>([]);
  readonly cerdaMap = signal<Map<number, string>>(new Map());
  readonly loteMap = signal<Map<number, string>>(new Map());
  readonly loading = signal<boolean>(false);
  readonly columns = ['fecha', 'destino', 'n_animales', 'clasificacion', 'diagnostico', 'accion'];

  constructor() {
    forkJoin({
      cerdas: this.cerdaService.list({ ordering: 'chapeta' }),
      lotes: this.loteService.list({ ordering: '-fecha_ingreso' }),
    }).subscribe(({ cerdas, lotes }) => {
      const cm = new Map<number, string>();
      for (const c of cerdas) cm.set(c.id_cerda, c.chapeta);
      this.cerdaMap.set(cm);
      const lm = new Map<number, string>();
      for (const l of lotes) lm.set(l.id_lote, l.codigo);
      this.loteMap.set(lm);
    });
    this.cargar();
  }

  destinoLabel(b: BajaAnimal): string {
    if (b.lote) return `Lote ${this.loteMap().get(b.lote) ?? '#' + b.lote}`;
    if (b.cerda) return `Cerda ${this.cerdaMap().get(b.cerda) ?? '#' + b.cerda}`;
    return '—';
  }

  clasifLabel(b: BajaAnimal): string { return CLASIFICACION_PATOLOGICA_LABEL[b.clasificacion] ?? b.clasificacion; }

  cargar(): void {
    this.loading.set(true);
    this.service.list().subscribe({
      next: (data) => { this.items.set(data); this.loading.set(false); },
      error: () => { this.loading.set(false); this.snack.open('Error al cargar bajas', 'Cerrar', { duration: 3000 }); },
    });
  }

  abrirCrear(): void {
    const ref = this.dialog.open<BajaFormDialog, void, BajaAnimal>(BajaFormDialog, { width: '640px' });
    ref.afterClosed().subscribe((r) => {
      if (r) { this.snack.open(`Baja registrada · ${r.n_animales} animal(es)`, 'Cerrar', { duration: 3000 }); this.cargar(); }
    });
  }
}
