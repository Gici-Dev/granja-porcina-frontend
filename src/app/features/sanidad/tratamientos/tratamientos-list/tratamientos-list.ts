import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { forkJoin } from 'rxjs';

import { Tratamiento } from '../../../../shared/models/sanidad.models';
import { MOTIVO_TRATAMIENTO_LABEL, TIPO_TRATAMIENTO_LABEL } from '../../../../shared/models/sanidad-enums';
import { Farmaco } from '../../../../shared/models/farmaco.model';
import { FarmacoService } from '../../services/farmaco.service';
import { CerdaService } from '../../../reproduccion/services/cerda.service';
import { LoteService } from '../../../lotes/services/lote.service';
import { TratamientoService } from '../../services/tratamiento.service';
import { TratamientoFormDialog } from '../tratamiento-form-dialog/tratamiento-form-dialog';

@Component({
  selector: 'app-tratamientos-list',
  standalone: true,
  imports: [
    DatePipe, MatTableModule, MatButtonModule, MatIconModule,
    MatProgressSpinnerModule, MatDialogModule, MatTooltipModule,
  ],
  templateUrl: './tratamientos-list.html',
  styleUrl: './tratamientos-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TratamientosList {
  private readonly service = inject(TratamientoService);
  private readonly farmacoService = inject(FarmacoService);
  private readonly cerdaService = inject(CerdaService);
  private readonly loteService = inject(LoteService);
  private readonly dialog = inject(MatDialog);
  private readonly snack = inject(MatSnackBar);

  readonly items = signal<Tratamiento[]>([]);
  readonly farmacoMap = signal<Map<number, Farmaco>>(new Map());
  readonly cerdaMap = signal<Map<number, string>>(new Map());
  readonly loteMap = signal<Map<number, string>>(new Map());
  readonly loading = signal<boolean>(false);
  readonly columns = ['fecha', 'tipo', 'farmaco', 'destino', 'motivo', 'animales', 'retiro', 'costo'];

  constructor() {
    forkJoin({
      farmacos: this.farmacoService.list(undefined, 'codigo'),
      cerdas: this.cerdaService.list({ ordering: 'chapeta' }),
      lotes: this.loteService.list({ ordering: '-fecha_ingreso' }),
    }).subscribe(({ farmacos, cerdas, lotes }) => {
      const fm = new Map<number, Farmaco>();
      for (const f of farmacos) fm.set(f.id_farmaco, f);
      this.farmacoMap.set(fm);
      const cm = new Map<number, string>();
      for (const c of cerdas) cm.set(c.id_cerda, c.chapeta);
      this.cerdaMap.set(cm);
      const lm = new Map<number, string>();
      for (const l of lotes) lm.set(l.id_lote, l.codigo);
      this.loteMap.set(lm);
    });
    this.cargar();
  }

  tipoLabel(t: Tratamiento): string { return TIPO_TRATAMIENTO_LABEL[t.tipo]; }
  motivoLabel(t: Tratamiento): string { return MOTIVO_TRATAMIENTO_LABEL[t.motivo]; }

  farmacoLabel(t: Tratamiento): string {
    const f = this.farmacoMap().get(t.farmaco);
    return f ? `${f.codigo} — ${f.nombre_comercial}` : `#${t.farmaco}`;
  }

  destinoLabel(t: Tratamiento): string {
    if (t.lote) return `Lote ${this.loteMap().get(t.lote) ?? '#' + t.lote}`;
    if (t.cerda) return `Cerda ${this.cerdaMap().get(t.cerda) ?? '#' + t.cerda}`;
    return '—';
  }

  formatoCRC(v: string): string {
    return new Intl.NumberFormat('es-CR', { style: 'currency', currency: 'CRC', maximumFractionDigits: 0 }).format(Number(v));
  }

  cargar(): void {
    this.loading.set(true);
    this.service.list().subscribe({
      next: (data) => { this.items.set(data); this.loading.set(false); },
      error: () => { this.loading.set(false); this.snack.open('Error al cargar tratamientos', 'Cerrar', { duration: 3000 }); },
    });
  }

  abrirCrear(): void {
    const ref = this.dialog.open<TratamientoFormDialog, void, Tratamiento>(TratamientoFormDialog, { width: '760px' });
    ref.afterClosed().subscribe((r) => {
      if (r) {
        this.snack.open(`Tratamiento registrado · Retiro hasta ${r.fecha_fin_retiro} · Lote bloqueado`, 'Cerrar', { duration: 4000 });
        this.cargar();
      }
    });
  }
}
