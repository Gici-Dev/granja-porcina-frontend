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

import { CausaBaja } from '../../../../shared/models/causa-baja.model';
import { SISTEMA_PATOLOGICO_LABEL } from '../../../../shared/models/sistema-patologico.enum';
import { ConfirmDialog, ConfirmDialogData } from '../../../../shared/components/confirm-dialog/confirm-dialog';
import { CausaBajaService } from '../../services/causa-baja.service';
import { CausaBajaFormDialog, CausaBajaFormDialogData } from '../causa-baja-form-dialog/causa-baja-form-dialog';

@Component({
  selector: 'app-causas-baja-list',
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
  templateUrl: './causas-baja-list.html',
  styleUrl: './causas-baja-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CausasBajaList {
  private readonly service = inject(CausaBajaService);
  private readonly dialog = inject(MatDialog);
  private readonly snack = inject(MatSnackBar);

  readonly causas = signal<CausaBaja[]>([]);
  readonly loading = signal<boolean>(false);
  readonly searchCtrl = new FormControl<string>('', { nonNullable: true });
  readonly columns = ['codigo', 'descripcion', 'sistema', 'flags', 'acciones'];

  etiquetaSistema(causa: CausaBaja): string {
    return SISTEMA_PATOLOGICO_LABEL[causa.sistema_patologico] ?? causa.sistema_patologico;
  }

  constructor() {
    this.cargar();
    this.searchCtrl.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged())
      .subscribe((v) => this.cargar(v));
  }

  cargar(search?: string): void {
    this.loading.set(true);
    this.service.list(search, 'descripcion').subscribe({
      next: (data) => {
        this.causas.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.snack.open('No se pudo cargar las causas', 'Cerrar', { duration: 3000 });
      },
    });
  }

  abrirCrear(): void {
    const ref = this.dialog.open<CausaBajaFormDialog, CausaBajaFormDialogData, CausaBaja>(
      CausaBajaFormDialog,
      { width: '560px', data: { mode: 'create' } },
    );
    ref.afterClosed().subscribe((result) => {
      if (result) {
        this.snack.open('Causa creada', 'Cerrar', { duration: 2500 });
        this.cargar(this.searchCtrl.value);
      }
    });
  }

  abrirEditar(causa: CausaBaja): void {
    const ref = this.dialog.open<CausaBajaFormDialog, CausaBajaFormDialogData, CausaBaja>(
      CausaBajaFormDialog,
      { width: '560px', data: { mode: 'edit', causa } },
    );
    ref.afterClosed().subscribe((result) => {
      if (result) {
        this.snack.open('Causa actualizada', 'Cerrar', { duration: 2500 });
        this.cargar(this.searchCtrl.value);
      }
    });
  }

  confirmarEliminar(causa: CausaBaja): void {
    const data: ConfirmDialogData = {
      title: 'Eliminar causa de baja',
      message: `¿Seguro que querés eliminar "${causa.descripcion}"? Esta acción no se puede deshacer.`,
      confirmText: 'Eliminar',
      variant: 'danger',
    };
    const ref = this.dialog.open<ConfirmDialog, ConfirmDialogData, boolean>(ConfirmDialog, {
      width: '420px',
      data,
    });
    ref.afterClosed().subscribe((ok) => {
      if (ok) this.eliminar(causa);
    });
  }

  private eliminar(causa: CausaBaja): void {
    this.service.delete(causa.id_causa).subscribe({
      next: () => {
        this.snack.open('Causa eliminada', 'Cerrar', { duration: 2500 });
        this.cargar(this.searchCtrl.value);
      },
      error: (err) => {
        const msg = err?.error?.detail ?? 'No se pudo eliminar la causa';
        this.snack.open(msg, 'Cerrar', { duration: 4000 });
      },
    });
  }
}
