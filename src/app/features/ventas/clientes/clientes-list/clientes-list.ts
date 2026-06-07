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

import { Cliente } from '../../../../shared/models/cliente.model';
import { TIPO_CLIENTE_LABEL } from '../../../../shared/models/tipo-cliente.enum';
import { ConfirmDialog, ConfirmDialogData } from '../../../../shared/components/confirm-dialog/confirm-dialog';
import { ClienteService } from '../../services/cliente.service';
import { ClienteFormDialog, ClienteFormDialogData } from '../cliente-form-dialog/cliente-form-dialog';

@Component({
  selector: 'app-clientes-list',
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
  templateUrl: './clientes-list.html',
  styleUrl: './clientes-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClientesList {
  private readonly service = inject(ClienteService);
  private readonly dialog = inject(MatDialog);
  private readonly snack = inject(MatSnackBar);

  readonly clientes = signal<Cliente[]>([]);
  readonly loading = signal<boolean>(false);
  readonly searchCtrl = new FormControl<string>('', { nonNullable: true });
  readonly columns = ['codigo', 'nombre', 'tipo', 'contacto', 'estado', 'acciones'];

  constructor() {
    this.cargar();
    this.searchCtrl.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged())
      .subscribe((v) => this.cargar(v));
  }

  etiquetaTipo(c: Cliente): string {
    return TIPO_CLIENTE_LABEL[c.tipo] ?? c.tipo;
  }

  cargar(search?: string): void {
    this.loading.set(true);
    this.service.list(search, 'nombre').subscribe({
      next: (data) => {
        this.clientes.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.snack.open('No se pudo cargar los clientes', 'Cerrar', { duration: 3000 });
      },
    });
  }

  abrirCrear(): void {
    const ref = this.dialog.open<ClienteFormDialog, ClienteFormDialogData, Cliente>(
      ClienteFormDialog,
      { width: '640px', data: { mode: 'create' } },
    );
    ref.afterClosed().subscribe((result) => {
      if (result) {
        this.snack.open('Cliente creado', 'Cerrar', { duration: 2500 });
        this.cargar(this.searchCtrl.value);
      }
    });
  }

  abrirEditar(cliente: Cliente): void {
    const ref = this.dialog.open<ClienteFormDialog, ClienteFormDialogData, Cliente>(
      ClienteFormDialog,
      { width: '640px', data: { mode: 'edit', cliente } },
    );
    ref.afterClosed().subscribe((result) => {
      if (result) {
        this.snack.open('Cliente actualizado', 'Cerrar', { duration: 2500 });
        this.cargar(this.searchCtrl.value);
      }
    });
  }

  confirmarEliminar(cliente: Cliente): void {
    const data: ConfirmDialogData = {
      title: 'Eliminar cliente',
      message: `¿Seguro que querés eliminar a "${cliente.nombre}"? Esta acción no se puede deshacer.`,
      confirmText: 'Eliminar',
      variant: 'danger',
    };
    const ref = this.dialog.open<ConfirmDialog, ConfirmDialogData, boolean>(ConfirmDialog, {
      width: '420px',
      data,
    });
    ref.afterClosed().subscribe((ok) => {
      if (ok) this.eliminar(cliente);
    });
  }

  private eliminar(cliente: Cliente): void {
    this.service.delete(cliente.id_cliente).subscribe({
      next: () => {
        this.snack.open('Cliente eliminado', 'Cerrar', { duration: 2500 });
        this.cargar(this.searchCtrl.value);
      },
      error: (err) => {
        const msg = err?.error?.detail ?? 'No se pudo eliminar el cliente';
        this.snack.open(msg, 'Cerrar', { duration: 4000 });
      },
    });
  }
}
