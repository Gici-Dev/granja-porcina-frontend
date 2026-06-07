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

import { Raza } from '../../../../shared/models/raza.model';
import { ConfirmDialog, ConfirmDialogData } from '../../../../shared/components/confirm-dialog/confirm-dialog';
import { RazaService } from '../../services/raza.service';
import { RazaFormDialog, RazaFormDialogData } from '../raza-form-dialog/raza-form-dialog';

@Component({
  selector: 'app-razas-list',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatDialogModule,
    MatTooltipModule,
  ],
  templateUrl: './razas-list.html',
  styleUrl: './razas-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RazasList {
  private readonly razaService = inject(RazaService);
  private readonly dialog = inject(MatDialog);
  private readonly snack = inject(MatSnackBar);

  readonly razas = signal<Raza[]>([]);
  readonly loading = signal<boolean>(false);
  readonly searchCtrl = new FormControl<string>('', { nonNullable: true });
  readonly columns = ['codigo', 'nombre', 'descripcion', 'acciones'];

  constructor() {
    this.cargar();
    this.searchCtrl.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged())
      .subscribe((value) => this.cargar(value));
  }

  cargar(search?: string): void {
    this.loading.set(true);
    this.razaService.list(search, 'nombre').subscribe({
      next: (data) => {
        this.razas.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.snack.open('No se pudo cargar las razas', 'Cerrar', { duration: 3000 });
      },
    });
  }

  abrirCrear(): void {
    const ref = this.dialog.open<RazaFormDialog, RazaFormDialogData, Raza>(RazaFormDialog, {
      width: '480px',
      data: { mode: 'create' },
    });
    ref.afterClosed().subscribe((result) => {
      if (result) {
        this.snack.open('Raza creada', 'Cerrar', { duration: 2500 });
        this.cargar(this.searchCtrl.value);
      }
    });
  }

  abrirEditar(raza: Raza): void {
    const ref = this.dialog.open<RazaFormDialog, RazaFormDialogData, Raza>(RazaFormDialog, {
      width: '480px',
      data: { mode: 'edit', raza },
    });
    ref.afterClosed().subscribe((result) => {
      if (result) {
        this.snack.open('Raza actualizada', 'Cerrar', { duration: 2500 });
        this.cargar(this.searchCtrl.value);
      }
    });
  }

  confirmarEliminar(raza: Raza): void {
    const data: ConfirmDialogData = {
      title: 'Eliminar raza',
      message: `¿Seguro que querés eliminar "${raza.nombre}"? Esta acción no se puede deshacer.`,
      confirmText: 'Eliminar',
      variant: 'danger',
    };
    const ref = this.dialog.open<ConfirmDialog, ConfirmDialogData, boolean>(ConfirmDialog, {
      width: '420px',
      data,
    });
    ref.afterClosed().subscribe((ok) => {
      if (ok) this.eliminar(raza);
    });
  }

  private eliminar(raza: Raza): void {
    this.razaService.delete(raza.id_raza).subscribe({
      next: () => {
        this.snack.open('Raza eliminada', 'Cerrar', { duration: 2500 });
        this.cargar(this.searchCtrl.value);
      },
      error: (err) => {
        const msg = err?.error?.detail ?? 'No se pudo eliminar la raza';
        this.snack.open(msg, 'Cerrar', { duration: 4000 });
      },
    });
  }
}
