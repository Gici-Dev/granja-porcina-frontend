import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { MatTabsModule } from '@angular/material/tabs';
import { forkJoin } from 'rxjs';

import { Lote } from '../../../../shared/models/lote.model';
import { TipoLote } from '../../../../shared/models/tipo-lote.enum';
import {
  CostoPorKg, CurvaConsumo, ICCritico, MonitorConsumo, ReporteConversionInicial,
} from '../../../../shared/models/lote-acciones.model';
import { LoteService } from '../../services/lote.service';
import { LoteAccionesService } from '../../services/lote-acciones.service';
import { AperturaEngordeDialog, AperturaEngordeDialogData } from '../../acciones/apertura-engorde-dialog/apertura-engorde-dialog';
import { CerrarDesarrolloDialog, CerrarDesarrolloDialogData } from '../../acciones/cerrar-desarrollo-dialog/cerrar-desarrollo-dialog';
import { ProyectarSalidaDialog, ProyectarSalidaDialogData } from '../../acciones/proyectar-salida-dialog/proyectar-salida-dialog';

@Component({
  selector: 'app-lote-detail',
  standalone: true,
  imports: [
    DatePipe, RouterLink, MatTabsModule, MatTableModule, MatButtonModule, MatIconModule,
    MatProgressSpinnerModule, MatDialogModule,
  ],
  templateUrl: './lote-detail.html',
  styleUrl: './lote-detail.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoteDetail {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly loteService = inject(LoteService);
  private readonly accionesService = inject(LoteAccionesService);
  private readonly dialog = inject(MatDialog);
  private readonly snack = inject(MatSnackBar);

  readonly lote = signal<Lote | null>(null);
  readonly loading = signal<boolean>(false);

  readonly monitor = signal<MonitorConsumo | null>(null);
  readonly ic = signal<ICCritico | null>(null);
  readonly conversion = signal<ReporteConversionInicial | null>(null);
  readonly curva = signal<CurvaConsumo | null>(null);
  readonly costo = signal<CostoPorKg | null>(null);
  readonly loadingTabs = signal<boolean>(false);

  readonly columnsConsumo = ['fecha', 'kg', 'acumulado'];
  readonly columnsCurva = ['fecha', 'real', 'teorico'];

  constructor() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (id) this.cargarTodo(id);
  }

  esDesarrollo(): boolean { return this.lote()?.tipo === TipoLote.Desarrollo; }

  cargarTodo(id: number): void {
    this.loading.set(true);
    this.loteService.getById(id).subscribe({
      next: (l) => { this.lote.set(l); this.loading.set(false); this.cargarTabs(id); },
      error: () => { this.loading.set(false); this.snack.open('Lote no encontrado', 'Cerrar', { duration: 3000 }); },
    });
  }

  cargarTabs(id: number): void {
    this.loadingTabs.set(true);
    forkJoin({
      monitor: this.accionesService.monitorConsumo(id),
      ic: this.accionesService.icCritico(id),
      conversion: this.accionesService.reporteConversion(id),
      curva: this.accionesService.curvaConsumo(id),
      costo: this.accionesService.costoPorKg(id),
    }).subscribe({
      next: ({ monitor, ic, conversion, curva, costo }) => {
        this.monitor.set(monitor);
        this.ic.set(ic);
        this.conversion.set(conversion);
        this.curva.set(curva);
        this.costo.set(costo);
        this.loadingTabs.set(false);
      },
      error: () => this.loadingTabs.set(false),
    });
  }

  formatoCRC(v: string | number | null): string {
    if (v == null) return '—';
    return new Intl.NumberFormat('es-CR', { style: 'currency', currency: 'CRC', maximumFractionDigits: 0 }).format(Number(v));
  }

  icColor(): string {
    const c = this.ic()?.ic_clasificacion;
    if (c === 'OPTIMO') return 'bg-green-100 text-green-800';
    if (c === 'ELEVADO') return 'bg-amber-100 text-amber-800';
    if (c === 'CRITICO') return 'bg-red-100 text-red-800';
    return 'bg-gray-100 text-gray-700';
  }

  abrirApertura(): void {
    const l = this.lote(); if (!l) return;
    const ref = this.dialog.open<AperturaEngordeDialog, AperturaEngordeDialogData, Lote>(
      AperturaEngordeDialog, { width: '640px', data: { lote: l } },
    );
    ref.afterClosed().subscribe((r) => {
      if (r) { this.snack.open(`Engorde abierto: ${r.codigo}`, 'Cerrar', { duration: 3000 }); this.router.navigate(['/lotes/detail', r.id_lote]); }
    });
  }

  abrirCerrar(): void {
    const l = this.lote(); if (!l) return;
    const ref = this.dialog.open<CerrarDesarrolloDialog, CerrarDesarrolloDialogData, Lote>(
      CerrarDesarrolloDialog, { width: '560px', data: { lote: l } },
    );
    ref.afterClosed().subscribe((r) => {
      if (r) { this.snack.open('Desarrollo cerrado', 'Cerrar', { duration: 2500 }); this.cargarTodo(l.id_lote); }
    });
  }

  abrirProyectar(): void {
    const l = this.lote(); if (!l) return;
    this.dialog.open<ProyectarSalidaDialog, ProyectarSalidaDialogData, boolean>(
      ProyectarSalidaDialog, { width: '560px', data: { lote: l } },
    );
  }
}
