import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { combineLatest, debounceTime, distinctUntilChanged, startWith } from 'rxjs';

import { Cerda } from '../../../../shared/models/cerda.model';
import {
  ESTADO_REPRODUCTIVO_COLOR,
  ESTADO_REPRODUCTIVO_LABEL,
  ESTADO_REPRODUCTIVO_OPTIONS,
  EstadoReproductivo,
} from '../../../../shared/models/estado-reproductivo.enum';
import { Raza } from '../../../../shared/models/raza.model';
import { ConfirmDialog, ConfirmDialogData } from '../../../../shared/components/confirm-dialog/confirm-dialog';
import { RazaService } from '../../../catalogos/services/raza.service';
import { CerdaService } from '../../services/cerda.service';
import { CerdaFormDialog, CerdaFormDialogData } from '../cerda-form-dialog/cerda-form-dialog';
import { BajaCerdaDialog, BajaCerdaDialogData } from '../baja-cerda-dialog/baja-cerda-dialog';
import { CerdaHistorialDialog, CerdaHistorialDialogData } from '../cerda-historial-dialog/cerda-historial-dialog';

@Component({
  selector: 'app-cerdas-list',
  standalone: true,
  imports: [
    ReactiveFormsModule, MatTableModule, MatButtonModule, MatIconModule,
    MatFormFieldModule, MatInputModule, MatSelectModule, MatCheckboxModule,
    MatProgressSpinnerModule, MatDialogModule, MatTooltipModule,
  ],
  templateUrl: './cerdas-list.html',
  styleUrl: './cerdas-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CerdasList {
  private readonly service = inject(CerdaService);
  private readonly razaService = inject(RazaService);
  private readonly dialog = inject(MatDialog);
  private readonly snack = inject(MatSnackBar);

  readonly items = signal<Cerda[]>([]);
  readonly razas = signal<Raza[]>([]);
  readonly loading = signal<boolean>(false);

  readonly searchCtrl = new FormControl<string>('', { nonNullable: true });
  readonly estadoCtrl = new FormControl<EstadoReproductivo | ''>('', { nonNullable: true });
  readonly razaCtrl = new FormControl<number | ''>('', { nonNullable: true });
  readonly soloActivasCtrl = new FormControl<boolean>(true, { nonNullable: true });

  readonly columns = ['chapeta', 'raza', 'edad', 'estado', 'partos', 'reemplazo', 'observaciones', 'activa', 'acciones'];
  readonly estadoOpciones = ESTADO_REPRODUCTIVO_OPTIONS;

  constructor() {
    this.razaService.list(undefined, 'nombre').subscribe({ next: (data) => this.razas.set(data) });

    combineLatest([
      this.searchCtrl.valueChanges.pipe(startWith(''), debounceTime(300), distinctUntilChanged()),
      this.estadoCtrl.valueChanges.pipe(startWith('' as EstadoReproductivo | '')),
      this.razaCtrl.valueChanges.pipe(startWith('' as number | '')),
      this.soloActivasCtrl.valueChanges.pipe(startWith(true)),
    ]).pipe(debounceTime(50)).subscribe(([search, estado, raza, soloActivas]) => {
      this.cargar({
        search: search || undefined,
        ordering: 'chapeta',
        estado_reproductivo: estado || undefined,
        raza: raza || undefined,
        activa: soloActivas ? true : undefined,
      });
    });
  }

  estadoLabel(c: Cerda): string {
    return ESTADO_REPRODUCTIVO_LABEL[c.estado_reproductivo] ?? c.estado_reproductivo;
  }

  estadoColor(c: Cerda): { bg: string; text: string } {
    return ESTADO_REPRODUCTIVO_COLOR[c.estado_reproductivo] ?? { bg: 'bg-gray-100', text: 'text-gray-700' };
  }

  razaNombre(c: Cerda): string {
    return c.raza?.nombre ?? '—';
  }

  edadAnios(c: Cerda): string {
    if (!c.fecha_nacimiento) return '—';
    const nac = new Date(c.fecha_nacimiento).getTime();
    const ahora = Date.now();
    const dias = Math.floor((ahora - nac) / (1000 * 60 * 60 * 24));
    if (dias < 30) return `${dias} d`;
    const meses = Math.floor(dias / 30);
    if (meses < 24) return `${meses} m`;
    const anios = (dias / 365).toFixed(1);
    return `${anios} años`;
  }

  cargar(filters: Parameters<CerdaService['list']>[0]): void {
    this.loading.set(true);
    this.service.list(filters).subscribe({
      next: (data) => { this.items.set(data); this.loading.set(false); },
      error: () => { this.loading.set(false); this.snack.open('Error al cargar cerdas', 'Cerrar', { duration: 3000 }); },
    });
  }

  private recargar(): void {
    this.cargar({
      search: this.searchCtrl.value || undefined,
      ordering: 'chapeta',
      estado_reproductivo: this.estadoCtrl.value || undefined,
      raza: this.razaCtrl.value || undefined,
      activa: this.soloActivasCtrl.value ? true : undefined,
    });
  }

  abrirCrear(): void {
    const ref = this.dialog.open<CerdaFormDialog, CerdaFormDialogData, Cerda>(
      CerdaFormDialog, { width: '720px', data: { mode: 'create' } },
    );
    ref.afterClosed().subscribe((r) => {
      if (r) { this.snack.open('Cerda creada', 'Cerrar', { duration: 2500 }); this.recargar(); }
    });
  }

  abrirEditar(c: Cerda): void {
    const ref = this.dialog.open<CerdaFormDialog, CerdaFormDialogData, Cerda>(
      CerdaFormDialog, { width: '720px', data: { mode: 'edit', cerda: c } },
    );
    ref.afterClosed().subscribe((r) => {
      if (r) { this.snack.open('Cerda actualizada', 'Cerrar', { duration: 2500 }); this.recargar(); }
    });
  }

  abrirHistorial(c: Cerda): void {
    this.dialog.open<CerdaHistorialDialog, CerdaHistorialDialogData, void>(
      CerdaHistorialDialog, { width: '900px', maxHeight: '90vh', data: { cerda: c } },
    );
  }

  abrirBaja(c: Cerda): void {
    const ref = this.dialog.open<BajaCerdaDialog, BajaCerdaDialogData, Cerda>(
      BajaCerdaDialog, { width: '560px', data: { cerda: c } },
    );
    ref.afterClosed().subscribe((r) => {
      if (r) { this.snack.open(`Cerda ${r.chapeta} dada de baja`, 'Cerrar', { duration: 2500 }); this.recargar(); }
    });
  }

  confirmarEliminar(c: Cerda): void {
    const data: ConfirmDialogData = {
      title: 'Eliminar cerda',
      message: `¿Seguro que querés eliminar "${c.chapeta}"? Se hace eliminación lógica. No se permite si tiene ciclo activo.`,
      confirmText: 'Eliminar', variant: 'danger',
    };
    const ref = this.dialog.open<ConfirmDialog, ConfirmDialogData, boolean>(ConfirmDialog, { width: '420px', data });
    ref.afterClosed().subscribe((ok) => { if (ok) this.eliminar(c); });
  }

  private eliminar(c: Cerda): void {
    this.service.delete(c.id_cerda).subscribe({
      next: () => { this.snack.open('Cerda eliminada', 'Cerrar', { duration: 2500 }); this.recargar(); },
      error: (err) => {
        const msg = err?.error?.detail ?? 'No se pudo eliminar (revisa si tiene ciclos activos)';
        this.snack.open(msg, 'Cerrar', { duration: 4000 });
      },
    });
  }
}
