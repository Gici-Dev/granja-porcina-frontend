import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { HttpClient, HttpParams } from '@angular/common/http';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { combineLatest, startWith } from 'rxjs';

import { environment } from '../../../../environments/environment';

interface FertilidadResponse {
  mes: number;
  anio: number;
  total_servicios: number;
  confirmaciones_positivas: number;
  tasa_prenez_pct: string | null;
  proyeccion_partos_4_meses: number;
  advertencia: string | null;
}

@Component({
  selector: 'app-reporte-fertilidad',
  standalone: true,
  imports: [
    ReactiveFormsModule, MatFormFieldModule, MatSelectModule,
    MatButtonModule, MatIconModule, MatProgressSpinnerModule,
  ],
  templateUrl: './reporte-fertilidad.html',
  styleUrl: './reporte-fertilidad.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReporteFertilidad {
  private readonly http = inject(HttpClient);

  readonly hoy = new Date();
  readonly data = signal<FertilidadResponse | null>(null);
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
    const params = new HttpParams().set('mes', mes).set('anio', anio);
    this.http.get<FertilidadResponse>(`${environment.apiUrl}/reportes/fertilidad/`, { params }).subscribe({
      next: (r) => { this.data.set(r); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }

  tasaColor(tasa: string | null): string {
    if (!tasa) return 'text-gray-500';
    const n = Number(tasa);
    if (n >= 85) return 'text-green-700';
    if (n >= 70) return 'text-amber-700';
    return 'text-red-700';
  }
}
