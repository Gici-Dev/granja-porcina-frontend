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

import { TipoAlimento } from '../../../../shared/models/tipo-alimento.model';
import { FASE_OBJETIVO_LABEL } from '../../../../shared/models/fase-objetivo.enum';
import { ConfirmDialog, ConfirmDialogData } from '../../../../shared/components/confirm-dialog/confirm-dialog';
import { TipoAlimentoService } from '../../services/tipo-alimento.service';
import { TipoAlimentoFormDialog, TipoAlimentoFormDialogData } from '../tipo-alimento-form-dialog/tipo-alimento-form-dialog';

@Component({
  selector: 'app-tipos-alimento-list',
  standalone: true,
  imports: [
    ReactiveFormsModule, MatTableModule, MatButtonModule, MatIconModule,
    MatFormFieldModule, MatInputModule, MatProgressSpinnerModule,
    MatDialogModule, MatTooltipModule,
  ],
  templateUrl: './tipos-alimento-list.html',
  styleUrl: './tipos-alimento-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TiposAlimentoList {
  private readonly service = inject(TipoAlimentoService);
  private readonly dialog = inject(MatDialog);
  private readonly snack = inject(MatSnackBar);

  readonly items = signal<TipoAlimento[]>([]);
  readonly loading = signal<boolean>(false);
  readonly searchCtrl = new FormControl<string>('', { nonNullable: true });
  readonly columns = ['codigo', 'nombre', 'fase', 'proteina', 'energia', 'stock_min', 'estado', 'acciones'];

  constructor() {
    this.cargar();
    this.searchCtrl.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged())
      .subscribe((v) => this.cargar(v));
  }

  faseLabel(item: TipoAlimento): string {
    return FASE_OBJETIVO_LABEL[item.fase_objetivo] ?? item.fase_objetivo;
  }

  cargar(search?: string): void {
    this.loading.set(true);
    this.service.list(search, 'codigo').subscribe({
      next: (data) => { this.items.set(data); this.loading.set(false); },
      error: () => { this.loading.set(false); this.snack.open('Error al cargar tipos', 'Cerrar', { duration: 3000 }); },
    });
  }

  abrirCrear(): void {
    const ref = this.dialog.open<TipoAlimentoFormDialog, TipoAlimentoFormDialogData, TipoAlimento>(
      TipoAlimentoFormDialog,
      { width: '640px', data: { mode: 'create' } },
    );
    ref.afterClosed().subscribe((r) => { if (r) { this.snack.open('Tipo creado', 'Cerrar', { duration: 2500 }); this.cargar(this.searchCtrl.value); } });
  }

  abrirEditar(item: TipoAlimento): void {
    const ref = this.dialog.open<TipoAlimentoFormDialog, TipoAlimentoFormDialogData, TipoAlimento>(
      TipoAlimentoFormDialog,
      { width: '640px', data: { mode: 'edit', tipo: item } },
    );
    ref.afterClosed().subscribe((r) => { if (r) { this.snack.open('Tipo actualizado', 'Cerrar', { duration: 2500 }); this.cargar(this.searchCtrl.value); } });
  }

  confirmarEliminar(item: TipoAlimento): void {
    const data: ConfirmDialogData = {
      title: 'Eliminar tipo de alimento',
      message: `¿Seguro que querés eliminar "${item.nombre}"? No se puede eliminar si hay entradas/ajustes asociados.`,
      confirmText: 'Eliminar', variant: 'danger',
    };
    const ref = this.dialog.open<ConfirmDialog, ConfirmDialogData, boolean>(ConfirmDialog, { width: '420px', data });
    ref.afterClosed().subscribe((ok) => { if (ok) this.eliminar(item); });
  }

  private eliminar(item: TipoAlimento): void {
    this.service.delete(item.id_tipo_alimento).subscribe({
      next: () => { this.snack.open('Tipo eliminado', 'Cerrar', { duration: 2500 }); this.cargar(this.searchCtrl.value); },
      error: (err) => {
        const msg = err?.error?.detail ?? 'No se pudo eliminar el tipo (probablemente tiene movimientos asociados)';
        this.snack.open(msg, 'Cerrar', { duration: 4000 });
      },
    });
  }
}
