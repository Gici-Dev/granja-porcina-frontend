import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatNativeDateModule } from '@angular/material/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';

import {
  EVENTO_DISPARADOR_OPTIONS, EventoDisparador, GenerarTareasInput, Tarea,
} from '../../../shared/models/tarea.model';
import { TareaService } from '../services/tarea.service';

@Component({
  selector: 'app-generar-tareas',
  standalone: true,
  imports: [
    ReactiveFormsModule, MatFormFieldModule, MatInputModule, MatSelectModule,
    MatButtonModule, MatIconModule, MatProgressSpinnerModule,
    MatDatepickerModule, MatNativeDateModule,
  ],
  templateUrl: './generar-tareas.html',
  styleUrl: './generar-tareas.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GenerarTareas {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(TareaService);
  private readonly snack = inject(MatSnackBar);

  readonly saving = signal<boolean>(false);
  readonly tareasGeneradas = signal<Tarea[]>([]);
  readonly eventoOpciones = EVENTO_DISPARADOR_OPTIONS;

  readonly form = this.fb.nonNullable.group({
    evento_disparador: [EventoDisparador.Parto, [Validators.required]],
    fecha_evento: [new Date(), [Validators.required]],
    entidad_origen: [''],
    id_entidad_origen: [null as number | null],
  });

  generar(): void {
    if (this.form.invalid || this.saving()) return;
    this.saving.set(true);
    const v = this.form.getRawValue();
    const payload: GenerarTareasInput = {
      evento_disparador: v.evento_disparador,
      fecha_evento: v.fecha_evento.toISOString(),
      entidad_origen: v.entidad_origen?.trim() || null,
      id_entidad_origen: v.id_entidad_origen ?? null,
    };
    this.service.generar(payload).subscribe({
      next: (r) => {
        this.saving.set(false);
        this.tareasGeneradas.set(r.tareas);
        this.snack.open(`${r.generadas} tareas generadas`, 'Cerrar', { duration: 3000 });
      },
      error: (err) => {
        this.saving.set(false);
        this.snack.open(err?.error?.detail ?? 'Error al generar tareas', 'Cerrar', { duration: 4000 });
      },
    });
  }
}
