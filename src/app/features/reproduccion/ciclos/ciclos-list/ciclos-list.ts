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
import { combineLatest, startWith } from 'rxjs';

import { Ciclo } from '../../../../shared/models/ciclo.model';
import { ESTADO_CICLO_COLOR, ESTADO_CICLO_LABEL, ESTADO_CICLO_OPTIONS, EstadoCiclo } from '../../../../shared/models/estado-ciclo.enum';
import { METODO_SERVICIO_LABEL } from '../../../../shared/models/metodo-servicio.enum';
import { ConfirmDialog, ConfirmDialogData } from '../../../../shared/components/confirm-dialog/confirm-dialog';
import { CicloService } from '../../services/ciclo.service';
import { CerdaService } from '../../services/cerda.service';
import { SementalService } from '../../services/semental.service';
import { CicloFormDialog, CicloFormDialogData } from '../ciclo-form-dialog/ciclo-form-dialog';

@Component({
  selector: 'app-ciclos-list',
  standalone: true,
  imports: [
    DatePipe, ReactiveFormsModule, MatTableModule, MatButtonModule, MatIconModule,
    MatFormFieldModule, MatSelectModule, MatProgressSpinnerModule, MatDialogModule, MatTooltipModule,
  ],
  templateUrl: './ciclos-list.html',
  styleUrl: './ciclos-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CiclosList {
  private readonly service = inject(CicloService);
  private readonly cerdaService = inject(CerdaService);
  private readonly sementalService = inject(SementalService);
  private readonly dialog = inject(MatDialog);
  private readonly snack = inject(MatSnackBar);

  readonly items = signal<Ciclo[]>([]);
  readonly loading = signal<boolean>(false);
  readonly cerdaMap = signal<Map<number, string>>(new Map());
  readonly sementalMap = signal<Map<number, string>>(new Map());

  readonly estadoCtrl = new FormControl<EstadoCiclo | ''>('', { nonNullable: true });

  readonly columns = ['cerda', 'fecha_servicio', 'metodo', 'semental', 'fpp', 'estado', 'acciones'];
  readonly estadoOpciones = ESTADO_CICLO_OPTIONS;

  constructor() {
    this.cerdaService.list({ ordering: 'chapeta' }).subscribe({
      next: (data) => {
        const m = new Map<number, string>();
        for (const c of data) m.set(c.id_cerda, c.chapeta);
        this.cerdaMap.set(m);
      },
    });
    this.sementalService.list(undefined, 'chapeta').subscribe({
      next: (data) => {
        const m = new Map<number, string>();
        for (const s of data) m.set(s.id_semental, s.chapeta);
        this.sementalMap.set(m);
      },
    });

    combineLatest([
      this.estadoCtrl.valueChanges.pipe(startWith('' as EstadoCiclo | '')),
    ]).subscribe(([estado]) => {
      this.cargar({ ordering: '-fecha_servicio', estado: estado || undefined });
    });
  }

  estadoLabel(c: Ciclo): string { return ESTADO_CICLO_LABEL[c.estado] ?? c.estado; }
  estadoColor(c: Ciclo): { bg: string; text: string } { return ESTADO_CICLO_COLOR[c.estado] ?? { bg: 'bg-gray-100', text: 'text-gray-700' }; }
  metodoLabel(c: Ciclo): string { return METODO_SERVICIO_LABEL[c.metodo_servicio] ?? c.metodo_servicio; }
  cerdaChapeta(c: Ciclo): string { return this.cerdaMap().get(c.cerda) ?? `#${c.cerda}`; }
  sementalChapeta(c: Ciclo): string {
    if (c.semental == null) return '—';
    return this.sementalMap().get(c.semental) ?? `#${c.semental}`;
  }

  cargar(filters: Parameters<CicloService['list']>[0]): void {
    this.loading.set(true);
    this.service.list(filters).subscribe({
      next: (data) => { this.items.set(data); this.loading.set(false); },
      error: () => { this.loading.set(false); this.snack.open('Error al cargar ciclos', 'Cerrar', { duration: 3000 }); },
    });
  }

  private recargar(): void {
    this.cargar({ ordering: '-fecha_servicio', estado: this.estadoCtrl.value || undefined });
  }

  abrirCrear(): void {
    const ref = this.dialog.open<CicloFormDialog, CicloFormDialogData, Ciclo>(
      CicloFormDialog, { width: '780px', data: { mode: 'create' } },
    );
    ref.afterClosed().subscribe((r) => {
      if (r) { this.snack.open(`Ciclo creado — FPP: ${r.fpp}`, 'Cerrar', { duration: 3000 }); this.recargar(); }
    });
  }

  abrirEditar(c: Ciclo): void {
    const ref = this.dialog.open<CicloFormDialog, CicloFormDialogData, Ciclo>(
      CicloFormDialog, { width: '780px', data: { mode: 'edit', ciclo: c } },
    );
    ref.afterClosed().subscribe((r) => {
      if (r) { this.snack.open('Ciclo actualizado', 'Cerrar', { duration: 2500 }); this.recargar(); }
    });
  }

  confirmarEliminar(c: Ciclo): void {
    const data: ConfirmDialogData = {
      title: 'Eliminar ciclo',
      message: `¿Eliminar el ciclo de ${this.cerdaChapeta(c)}? No se puede deshacer.`,
      confirmText: 'Eliminar', variant: 'danger',
    };
    const ref = this.dialog.open<ConfirmDialog, ConfirmDialogData, boolean>(ConfirmDialog, { width: '420px', data });
    ref.afterClosed().subscribe((ok) => {
      if (ok) {
        this.service.delete(c.id_ciclo).subscribe({
          next: () => { this.snack.open('Ciclo eliminado', 'Cerrar', { duration: 2500 }); this.recargar(); },
          error: (err) => this.snack.open(err?.error?.detail ?? 'No se pudo eliminar', 'Cerrar', { duration: 4000 }),
        });
      }
    });
  }
}
