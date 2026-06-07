import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatNativeDateModule } from '@angular/material/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { combineLatest, startWith } from 'rxjs';

import { IncidenciaEnfermedades } from '../../../shared/models/sanidad.models';
import { CalendarioSanitarioService } from '../services/calendario-sanitario.service';

@Component({
  selector: 'app-incidencia',
  standalone: true,
  imports: [
    DatePipe, ReactiveFormsModule, MatTableModule, MatFormFieldModule, MatInputModule,
    MatDatepickerModule, MatNativeDateModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule,
  ],
  templateUrl: './incidencia.html',
  styleUrl: './incidencia.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Incidencia {
  private readonly service = inject(CalendarioSanitarioService);

  readonly hoy = new Date();
  readonly hace30 = new Date(this.hoy.getTime() - 30 * 24 * 3600 * 1000);

  readonly data = signal<IncidenciaEnfermedades | null>(null);
  readonly loading = signal<boolean>(false);

  readonly desdeCtrl = new FormControl<Date>(this.hace30, { nonNullable: true });
  readonly hastaCtrl = new FormControl<Date>(this.hoy, { nonNullable: true });

  readonly columns = ['clasificacion', 'cantidad', 'porcentaje'];

  constructor() {
    combineLatest([
      this.desdeCtrl.valueChanges.pipe(startWith(this.desdeCtrl.value)),
      this.hastaCtrl.valueChanges.pipe(startWith(this.hastaCtrl.value)),
    ]).subscribe(([d, h]) => this.cargar(d, h));
  }

  private toIso(d: Date): string {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  cargar(desde: Date, hasta: Date): void {
    this.loading.set(true);
    this.service.incidenciaEnfermedades(this.toIso(desde), this.toIso(hasta)).subscribe({
      next: (r) => { this.data.set(r); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }
}
