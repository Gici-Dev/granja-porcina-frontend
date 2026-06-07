import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { combineLatest, startWith } from 'rxjs';

import { ReporteDestete, ReportesMaternidadService } from '../services/reportes-maternidad.service';

@Component({
  selector: 'app-reporte-destete',
  standalone: true,
  imports: [
    ReactiveFormsModule, MatFormFieldModule, MatSelectModule,
    MatButtonModule, MatIconModule, MatProgressSpinnerModule,
  ],
  templateUrl: './reporte-destete.html',
  styleUrl: './reporte-destete.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReporteDestetePage {
  private readonly service = inject(ReportesMaternidadService);

  readonly hoy = new Date();
  readonly data = signal<ReporteDestete | null>(null);
  readonly loading = signal<boolean>(false);

  readonly mesCtrl = new FormControl<number>(this.hoy.getMonth() + 1, { nonNullable: true });
  readonly anioCtrl = new FormControl<number>(this.hoy.getFullYear(), { nonNullable: true });

  readonly meses = [
    { v: 1, l: 'Enero' }, { v: 2, l: 'Febrero' }, { v: 3, l: 'Marzo' },
    { v: 4, l: 'Abril' }, { v: 5, l: 'Mayo' }, { v: 6, l: 'Junio' },
    { v: 7, l: 'Julio' }, { v: 8, l: 'Agosto' }, { v: 9, l: 'Septiembre' },
    { v: 10, l: 'Octubre' }, { v: 11, l: 'Noviembre' }, { v: 12, l: 'Diciembre' },
  ];
  readonly anios = Array.from({ length: 5 }, (_, i) => this.hoy.getFullYear() - i);

  constructor() {
    combineLatest([
      this.mesCtrl.valueChanges.pipe(startWith(this.mesCtrl.value)),
      this.anioCtrl.valueChanges.pipe(startWith(this.anioCtrl.value)),
    ]).subscribe(([mes, anio]) => this.cargar(mes, anio));
  }

  cargar(mes: number, anio: number): void {
    this.loading.set(true);
    this.service.destete(mes, anio).subscribe({
      next: (r) => { this.data.set(r); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }
}
