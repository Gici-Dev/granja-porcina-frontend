import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';

import { Rol } from '../../../../shared/models/rol.model';
import { ConfirmDialog, ConfirmDialogData } from '../../../../shared/components/confirm-dialog/confirm-dialog';
import { RolAdminService } from '../../services/rol-admin.service';
import { RolFormDialog, RolFormDialogData } from '../rol-form-dialog/rol-form-dialog';
import { PermisosDialog, PermisosDialogData } from '../permisos-dialog/permisos-dialog';

@Component({
  selector: 'app-roles-list',
  standalone: true,
  imports: [
    MatTableModule, MatButtonModule, MatIconModule,
    MatProgressSpinnerModule, MatDialogModule, MatTooltipModule,
  ],
  templateUrl: './roles-list.html',
  styleUrl: './roles-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RolesList {
  private readonly service = inject(RolAdminService);
  private readonly dialog = inject(MatDialog);
  private readonly snack = inject(MatSnackBar);

  readonly items = signal<Rol[]>([]);
  readonly loading = signal<boolean>(false);
  readonly columns = ['codigo', 'nombre', 'descripcion', 'permisos', 'estado', 'acciones'];

  constructor() { this.cargar(); }

  cargar(): void {
    this.loading.set(true);
    this.service.listRoles().subscribe({
      next: (data) => { this.items.set(data); this.loading.set(false); },
      error: () => { this.loading.set(false); this.snack.open('Error al cargar roles', 'Cerrar', { duration: 3000 }); },
    });
  }

  abrirCrear(): void {
    const ref = this.dialog.open<RolFormDialog, RolFormDialogData, Rol>(
      RolFormDialog, { width: '560px', data: { mode: 'create' } },
    );
    ref.afterClosed().subscribe((r) => {
      if (r) { this.snack.open('Rol creado', 'Cerrar', { duration: 2500 }); this.cargar(); }
    });
  }

  abrirEditar(r: Rol): void {
    const ref = this.dialog.open<RolFormDialog, RolFormDialogData, Rol>(
      RolFormDialog, { width: '560px', data: { mode: 'edit', rol: r } },
    );
    ref.afterClosed().subscribe((res) => {
      if (res) { this.snack.open('Rol actualizado', 'Cerrar', { duration: 2500 }); this.cargar(); }
    });
  }

  abrirPermisos(r: Rol): void {
    const ref = this.dialog.open<PermisosDialog, PermisosDialogData, boolean>(
      PermisosDialog, { width: '720px', data: { rol: r } },
    );
    ref.afterClosed().subscribe((ok) => {
      if (ok) { this.snack.open('Permisos asignados', 'Cerrar', { duration: 2500 }); this.cargar(); }
    });
  }

  confirmarEliminar(r: Rol): void {
    const data: ConfirmDialogData = {
      title: 'Eliminar rol',
      message: `¿Eliminar el rol "${r.nombre}"? No se puede eliminar si tiene usuarios asignados.`,
      confirmText: 'Eliminar', variant: 'danger',
    };
    const ref = this.dialog.open<ConfirmDialog, ConfirmDialogData, boolean>(ConfirmDialog, { width: '420px', data });
    ref.afterClosed().subscribe((ok) => {
      if (ok) {
        this.service.delete(r.id_rol).subscribe({
          next: () => { this.snack.open('Rol eliminado', 'Cerrar', { duration: 2500 }); this.cargar(); },
          error: (err) => this.snack.open(err?.error?.detail ?? 'No se pudo eliminar', 'Cerrar', { duration: 4000 }),
        });
      }
    });
  }
}
