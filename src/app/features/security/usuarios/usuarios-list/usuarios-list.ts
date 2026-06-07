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

import { Usuario } from '../../../../shared/models/usuario.model';
import { ConfirmDialog, ConfirmDialogData } from '../../../../shared/components/confirm-dialog/confirm-dialog';
import { UsuarioAdminService } from '../../services/usuario-admin.service';
import { UsuarioFormDialog, UsuarioFormDialogData } from '../usuario-form-dialog/usuario-form-dialog';

@Component({
  selector: 'app-usuarios-list',
  standalone: true,
  imports: [
    DatePipe, ReactiveFormsModule, MatTableModule, MatButtonModule, MatIconModule,
    MatFormFieldModule, MatInputModule, MatProgressSpinnerModule,
    MatDialogModule, MatTooltipModule,
  ],
  templateUrl: './usuarios-list.html',
  styleUrl: './usuarios-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UsuariosList {
  private readonly service = inject(UsuarioAdminService);
  private readonly dialog = inject(MatDialog);
  private readonly snack = inject(MatSnackBar);

  readonly items = signal<Usuario[]>([]);
  readonly loading = signal<boolean>(false);
  readonly searchCtrl = new FormControl<string>('', { nonNullable: true });
  readonly columns = ['nombre', 'correo', 'rol', 'telefono', 'estado', 'ultimo_login', 'acciones'];

  constructor() {
    this.cargar();
    this.searchCtrl.valueChanges
      .pipe(debounceTime(300), distinctUntilChanged())
      .subscribe((v) => this.cargar(v));
  }

  cargar(search?: string): void {
    this.loading.set(true);
    this.service.list(search).subscribe({
      next: (data) => { this.items.set(data); this.loading.set(false); },
      error: () => { this.loading.set(false); this.snack.open('Error al cargar usuarios', 'Cerrar', { duration: 3000 }); },
    });
  }

  abrirCrear(): void {
    const ref = this.dialog.open<UsuarioFormDialog, UsuarioFormDialogData, Usuario>(
      UsuarioFormDialog, { width: '640px', data: { mode: 'create' } },
    );
    ref.afterClosed().subscribe((r) => {
      if (r) { this.snack.open('Usuario creado', 'Cerrar', { duration: 2500 }); this.cargar(this.searchCtrl.value); }
    });
  }

  abrirEditar(u: Usuario): void {
    const ref = this.dialog.open<UsuarioFormDialog, UsuarioFormDialogData, Usuario>(
      UsuarioFormDialog, { width: '640px', data: { mode: 'edit', usuario: u } },
    );
    ref.afterClosed().subscribe((r) => {
      if (r) { this.snack.open('Usuario actualizado', 'Cerrar', { duration: 2500 }); this.cargar(this.searchCtrl.value); }
    });
  }

  confirmarEliminar(u: Usuario): void {
    const data: ConfirmDialogData = {
      title: 'Eliminar usuario',
      message: `¿Eliminar a "${u.nombre} ${u.apellidos}"? Esta acción no se puede deshacer.`,
      confirmText: 'Eliminar', variant: 'danger',
    };
    const ref = this.dialog.open<ConfirmDialog, ConfirmDialogData, boolean>(ConfirmDialog, { width: '420px', data });
    ref.afterClosed().subscribe((ok) => {
      if (ok) {
        this.service.delete(u.id_usuario).subscribe({
          next: () => { this.snack.open('Usuario eliminado', 'Cerrar', { duration: 2500 }); this.cargar(this.searchCtrl.value); },
          error: (err) => this.snack.open(err?.error?.detail ?? 'No se pudo eliminar', 'Cerrar', { duration: 4000 }),
        });
      }
    });
  }
}
