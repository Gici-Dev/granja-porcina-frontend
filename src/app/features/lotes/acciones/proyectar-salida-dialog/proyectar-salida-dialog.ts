import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { ProyeccionSalida } from '../../../../shared/models/lote-acciones.model';
import { Lote } from '../../../../shared/models/lote.model';
import { LoteAccionesService } from '../../services/lote-acciones.service';

export interface ProyectarSalidaDialogData { lote: Lote; }

@Component({
  selector: 'app-proyectar-salida-dialog',
  standalone: true,
  imports: [
    DatePipe, ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule,
    MatButtonModule, MatIconModule, MatProgressSpinnerModule,
  ],
  templateUrl: './proyectar-salida-dialog.html',
  styleUrl: './proyectar-salida-dialog.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProyectarSalidaDialog {
  private readonly fb = inject(FormBuilder);
  private readonly service = inject(LoteAccionesService);
  private readonly dialogRef = inject(MatDialogRef<ProyectarSalidaDialog, boolean>);
  protected readonly data = inject<ProyectarSalidaDialogData>(MAT_DIALOG_DATA);

  readonly loading = signal<boolean>(false);
  readonly proyeccion = signal<ProyeccionSalida | null>(null);
  readonly serverError = signal<string>('');

  readonly form = this.fb.nonNullable.group({
    peso_objetivo_kg: ['100'],
  });

  proyectar(): void {
    this.loading.set(true);
    this.serverError.set('');
    const peso = this.form.controls.peso_objetivo_kg.value || undefined;
    this.service.proyectarSalida(this.data.lote.id_lote, peso).subscribe({
      next: (r) => { this.proyeccion.set(r); this.loading.set(false); },
      error: (err) => {
        this.loading.set(false);
        this.serverError.set(err?.error?.detail ?? 'No se pudo calcular la proyección');
      },
    });
  }
}
