import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { startWith } from 'rxjs';

import { EventoCalendario } from '../../../../shared/models/sanidad.models';
import { ESTADO_EVENTO_COLOR, ESTADO_EVENTO_LABEL, ESTADO_EVENTO_OPTIONS, EstadoEventoCalendario } from '../../../../shared/models/sanidad-enums';
import { LoteService } from '../../../lotes/services/lote.service';
import { CalendarioSanitarioService } from '../../services/calendario-sanitario.service';

@Component({
  selector: 'app-eventos-list',
  standalone: true,
  imports: [
    DatePipe, ReactiveFormsModule, MatTableModule, MatButtonModule, MatIconModule,
    MatFormFieldModule, MatSelectModule, MatProgressSpinnerModule,
  ],
  templateUrl: './eventos-list.html',
  styleUrl: './eventos-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EventosList {
  private readonly service = inject(CalendarioSanitarioService);
  private readonly loteService = inject(LoteService);

  readonly items = signal<EventoCalendario[]>([]);
  readonly loteMap = signal<Map<number, string>>(new Map());
  readonly loading = signal<boolean>(false);

  readonly estadoCtrl = new FormControl<EstadoEventoCalendario | ''>('', { nonNullable: true });

  readonly columns = ['fecha_programada', 'plantilla', 'lote', 'estado', 'fecha_aplicada'];
  readonly estadoOpciones = ESTADO_EVENTO_OPTIONS;

  constructor() {
    this.loteService.list({ ordering: '-fecha_ingreso' }).subscribe({
      next: (lotes) => {
        const m = new Map<number, string>();
        for (const l of lotes) m.set(l.id_lote, l.codigo);
        this.loteMap.set(m);
      },
    });

    this.estadoCtrl.valueChanges.pipe(startWith('' as EstadoEventoCalendario | '')).subscribe((estado) => {
      this.cargar({ estado: estado || undefined });
    });
  }

  loteCodigo(e: EventoCalendario): string {
    if (!e.lote) return '—';
    return this.loteMap().get(e.lote) ?? `#${e.lote}`;
  }
  estadoLabel(e: EventoCalendario): string { return ESTADO_EVENTO_LABEL[e.estado]; }
  estadoColor(e: EventoCalendario): { bg: string; text: string } { return ESTADO_EVENTO_COLOR[e.estado]; }

  cargar(filters: { estado?: EstadoEventoCalendario }): void {
    this.loading.set(true);
    this.service.listEventos(filters).subscribe({
      next: (data) => { this.items.set(data); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }
}
