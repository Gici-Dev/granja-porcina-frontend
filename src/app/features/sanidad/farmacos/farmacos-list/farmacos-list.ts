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

import { Farmaco } from '../../../../shared/models/farmaco.model';
import { CATEGORIA_FARMACO_LABEL } from '../../../../shared/models/categoria-farmaco.enum';
import { VIA_ADMINISTRACION_LABEL } from '../../../../shared/models/via-administracion.enum';
import { ConfirmDialog, ConfirmDialogData } from '../../../../shared/components/confirm-dialog/confirm-dialog';
import { FarmacoService } from '../../services/farmaco.service';
import { FarmacoFormDialog, FarmacoFormDialogData } from '../farmaco-form-dialog/farmaco-form-dialog';
import { EntradaFarmacoDialog } from '../entrada-farmaco-dialog/entrada-farmaco-dialog';

@Component({
  selector: 'app-farmacos-list',
  standalone: true,
  imports: [
    ReactiveFormsModule, MatTableModule, MatButtonModule, MatIconModule,
    MatFormFieldModule, MatInputModule, MatProgressSpinnerModule,
    MatDialogModule, MatTooltipModule,
  ],
  templateUrl: './farmacos-list.html',
  styleUrl: './farmacos-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FarmacosList {
  private readonly service = inject(FarmacoService);
  private readonly dialog = inject(MatDialog);
  private readonly snack = inject(MatSnackBar);

  readonly items = signal<Farmaco[]>([]);
  readonly loading = signal<boolean>(false);
  readonly searchCtrl = new FormControl<string>('', { nonNullable: true });
  readonly columns = ['codigo', 'nombre', 'principio', 'categoria', 'via', 'retiro', 'stock_min', 'estado', 'acciones'];

  constructor() {
    this.cargar();
    this.searchCtrl.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged())
      .subscribe((v) => this.cargar(v));
  }

  categoriaLabel(f: Farmaco): string { return CATEGORIA_FARMACO_LABEL[f.categoria] ?? f.categoria; }
  viaLabel(f: Farmaco): string { return f.via_default ? (VIA_ADMINISTRACION_LABEL[f.via_default] ?? f.via_default) : '—'; }

  cargar(search?: string): void {
    this.loading.set(true);
    this.service.list(search, 'codigo').subscribe({
      next: (data) => { this.items.set(data); this.loading.set(false); },
      error: () => { this.loading.set(false); this.snack.open('Error al cargar fármacos', 'Cerrar', { duration: 3000 }); },
    });
  }

  abrirEntrada(): void {
    const ref = this.dialog.open<EntradaFarmacoDialog, void, boolean>(
      EntradaFarmacoDialog, { width: '640px' },
    );
    ref.afterClosed().subscribe((ok) => {
      if (ok) this.snack.open('Entrada registrada — inventario actualizado', 'Cerrar', { duration: 2500 });
    });
  }

  abrirCrear(): void {
    const ref = this.dialog.open<FarmacoFormDialog, FarmacoFormDialogData, Farmaco>(
      FarmacoFormDialog, { width: '720px', data: { mode: 'create' } },
    );
    ref.afterClosed().subscribe((r) => {
      if (r) { this.snack.open('Fármaco creado', 'Cerrar', { duration: 2500 }); this.cargar(this.searchCtrl.value); }
    });
  }

  abrirEditar(f: Farmaco): void {
    const ref = this.dialog.open<FarmacoFormDialog, FarmacoFormDialogData, Farmaco>(
      FarmacoFormDialog, { width: '720px', data: { mode: 'edit', farmaco: f } },
    );
    ref.afterClosed().subscribe((r) => {
      if (r) { this.snack.open('Fármaco actualizado', 'Cerrar', { duration: 2500 }); this.cargar(this.searchCtrl.value); }
    });
  }

  confirmarEliminar(f: Farmaco): void {
    const data: ConfirmDialogData = {
      title: 'Eliminar fármaco',
      message: `¿Seguro que querés eliminar "${f.nombre_comercial}"? No se puede eliminar si tiene movimientos asociados.`,
      confirmText: 'Eliminar', variant: 'danger',
    };
    const ref = this.dialog.open<ConfirmDialog, ConfirmDialogData, boolean>(ConfirmDialog, { width: '420px', data });
    ref.afterClosed().subscribe((ok) => { if (ok) this.eliminar(f); });
  }

  private eliminar(f: Farmaco): void {
    this.service.delete(f.id_farmaco).subscribe({
      next: () => { this.snack.open('Fármaco eliminado', 'Cerrar', { duration: 2500 }); this.cargar(this.searchCtrl.value); },
      error: (err) => {
        const msg = err?.error?.detail ?? 'No se pudo eliminar (tiene tratamientos asociados)';
        this.snack.open(msg, 'Cerrar', { duration: 4000 });
      },
    });
  }
}
