import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';

import {
  GastosMensuales,
  ProyeccionCompras,
  ReportesAlimentacionService,
  StockBajoItem,
} from '../services/reportes-alimentacion.service';

@Component({
  selector: 'app-reportes-alimentacion',
  standalone: true,
  imports: [DatePipe, MatTableModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  templateUrl: './reportes-alimentacion.html',
  styleUrl: './reportes-alimentacion.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReportesAlimentacion {
  private readonly service = inject(ReportesAlimentacionService);

  readonly stockBajo = signal<StockBajoItem[]>([]);
  readonly gastos = signal<GastosMensuales | null>(null);
  readonly proyeccion = signal<ProyeccionCompras | null>(null);

  readonly loadingStock = signal<boolean>(false);
  readonly loadingGastos = signal<boolean>(false);
  readonly loadingProyeccion = signal<boolean>(false);

  readonly columnsStock = ['codigo', 'nombre', 'actual', 'minimo', 'deficit'];
  readonly columnsGastos = ['fase', 'kg', 'costo', 'despachos', 'pct'];
  readonly columnsProyeccion = ['fase', 'tipos', 'requeridos', 'stock', 'comprar'];

  readonly hoy = new Date();
  readonly mesActual = this.hoy.getMonth() + 1;
  readonly anioActual = this.hoy.getFullYear();

  constructor() { this.recargarTodo(); }

  recargarTodo(): void {
    this.cargarStock();
    this.cargarGastos();
    this.cargarProyeccion();
  }

  cargarStock(): void {
    this.loadingStock.set(true);
    this.service.stockBajo().subscribe({
      next: (r) => { this.stockBajo.set(r.items); this.loadingStock.set(false); },
      error: () => this.loadingStock.set(false),
    });
  }

  cargarGastos(): void {
    this.loadingGastos.set(true);
    this.service.gastosMensuales(this.mesActual, this.anioActual).subscribe({
      next: (r) => { this.gastos.set(r); this.loadingGastos.set(false); },
      error: () => this.loadingGastos.set(false),
    });
  }

  cargarProyeccion(): void {
    this.loadingProyeccion.set(true);
    this.service.proyeccionCompras(30).subscribe({
      next: (r) => { this.proyeccion.set(r); this.loadingProyeccion.set(false); },
      error: () => this.loadingProyeccion.set(false),
    });
  }

  formatoCRC(value: string | number): string {
    return new Intl.NumberFormat('es-CR', { style: 'currency', currency: 'CRC', maximumFractionDigits: 0 }).format(Number(value));
  }
}
