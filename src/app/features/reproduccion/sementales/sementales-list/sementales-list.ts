import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { debounceTime, distinctUntilChanged } from 'rxjs';

import { Semental } from '../../../../shared/models/semental.model';
import { ConfirmDialog, ConfirmDialogData } from '../../../../shared/components/confirm-dialog/confirm-dialog';
import { SementalService } from '../../services/semental.service';
import { SementalFormDialog, SementalFormDialogData } from '../semental-form-dialog/semental-form-dialog';

@Component({
  selector: 'app-sementales-list',
  standalone: true,
  imports: [
    DatePipe, ReactiveFormsModule, MatTableModule, MatButtonModule, MatIconModule,
    MatFormFieldModule, MatInputModule, MatProgressSpinnerModule,
    MatDialogModule, MatTooltipModule,
  ],
  templateUrl: './sementales-list.html',
  styleUrl: './sementales-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SementalesList {
  private readonly service = inject(SementalService);
  private readonly dialog = inject(MatDialog);
  private readonly snack = inject(MatSnackBar);

  readonly items = signal<Semental[]>([]);
  readonly loading = signal<boolean>(false);
  readonly searchCtrl = new FormControl<string>('', { nonNullable: true });
  readonly columns = ['chapeta', 'raza', 'fecha_nacimiento', 'procedencia', 'estado', 'acciones'];

  constructor() {
    this.cargar();
    this.searchCtrl.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged())
      .subscribe((v) => this.cargar(v));
  }

  razaNombre(s: Semental): string {
    return s.raza?.nombre ?? '—';
  }

  cargar(search?: string): void {
    this.loading.set(true);
    this.service.list(search, 'chapeta').subscribe({
      next: (data) => { this.items.set(data); this.loading.set(false); },
      error: () => { this.loading.set(false); this.snack.open('Error al cargar sementales', 'Cerrar', { duration: 3000 }); },
    });
  }

  abrirCrear(): void {
    const ref = this.dialog.open<SementalFormDialog, SementalFormDialogData, Semental>(
      SementalFormDialog,
      { width: '560px', data: { mode: 'create' } },
    );
    ref.afterClosed().subscribe((r) => {
      if (r) { this.snack.open('Semental creado', 'Cerrar', { duration: 2500 }); this.cargar(this.searchCtrl.value); }
    });
  }

  abrirEditar(s: Semental): void {
    const ref = this.dialog.open<SementalFormDialog, SementalFormDialogData, Semental>(
      SementalFormDialog,
      { width: '560px', data: { mode: 'edit', semental: s } },
    );
    ref.afterClosed().subscribe((r) => {
      if (r) { this.snack.open('Semental actualizado', 'Cerrar', { duration: 2500 }); this.cargar(this.searchCtrl.value); }
    });
  }

  confirmarEliminar(s: Semental): void {
    const data: ConfirmDialogData = {
      title: 'Eliminar semental',
      message: `¿Seguro que querés eliminar el semental "${s.chapeta}"?`,
      confirmText: 'Eliminar', variant: 'danger',
    };
    const ref = this.dialog.open<ConfirmDialog, ConfirmDialogData, boolean>(ConfirmDialog, { width: '420px', data });
    ref.afterClosed().subscribe((ok) => { if (ok) this.eliminar(s); });
  }

  private eliminar(s: Semental): void {
    this.service.delete(s.id_semental).subscribe({
      next: () => { this.snack.open('Semental eliminado', 'Cerrar', { duration: 2500 }); this.cargar(this.searchCtrl.value); },
      error: (err) => {
        const msg = err?.error?.detail ?? 'No se pudo eliminar (tiene ciclos asociados)';
        this.snack.open(msg, 'Cerrar', { duration: 4000 });
      },
    });
  }
}
