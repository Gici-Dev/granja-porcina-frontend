import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { Rol } from '../../../../shared/models/rol.model';
import { Permiso, RolAdminService } from '../../services/rol-admin.service';

export interface PermisosDialogData {
  rol: Rol;
}

@Component({
  selector: 'app-permisos-dialog',
  standalone: true,
  imports: [FormsModule, MatDialogModule, MatCheckboxModule, MatButtonModule, MatProgressSpinnerModule],
  templateUrl: './permisos-dialog.html',
  styleUrl: './permisos-dialog.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PermisosDialog {
  private readonly service = inject(RolAdminService);
  private readonly dialogRef = inject(MatDialogRef<PermisosDialog, boolean>);
  protected readonly data = inject<PermisosDialogData>(MAT_DIALOG_DATA);

  readonly loading = signal<boolean>(false);
  readonly saving = signal<boolean>(false);
  readonly serverError = signal<string>('');
  readonly grupos = signal<Array<{ modulo: string; permisos: Permiso[] }>>([]);
  readonly seleccionados = signal<Set<string>>(new Set(this.data.rol.permisos));

  constructor() {
    this.loading.set(true);
    this.service.listPermisos().subscribe({
      next: (data) => {
        const porModulo = new Map<string, Permiso[]>();
        for (const p of data) {
          const arr = porModulo.get(p.modulo) ?? [];
          arr.push(p);
          porModulo.set(p.modulo, arr);
        }
        this.grupos.set(Array.from(porModulo.entries()).map(([modulo, permisos]) => ({ modulo, permisos })));
        this.loading.set(false);
      },
      error: () => { this.loading.set(false); this.serverError.set('No se pudieron cargar los permisos'); },
    });
  }

  esta(p: Permiso): boolean {
    return this.seleccionados().has(p.codigo);
  }

  toggle(p: Permiso, checked: boolean): void {
    this.seleccionados.update((set) => {
      const next = new Set(set);
      if (checked) next.add(p.codigo); else next.delete(p.codigo);
      return next;
    });
  }

  toggleModulo(modulo: string, checked: boolean): void {
    const grupo = this.grupos().find((g) => g.modulo === modulo);
    if (!grupo) return;
    this.seleccionados.update((set) => {
      const next = new Set(set);
      for (const p of grupo.permisos) {
        if (checked) next.add(p.codigo); else next.delete(p.codigo);
      }
      return next;
    });
  }

  todosModulo(modulo: string): boolean {
    const grupo = this.grupos().find((g) => g.modulo === modulo);
    if (!grupo) return false;
    return grupo.permisos.every((p) => this.seleccionados().has(p.codigo));
  }

  guardar(): void {
    if (this.saving()) return;
    this.saving.set(true);
    this.serverError.set('');
    this.service.asignarPermisos(this.data.rol.id_rol, Array.from(this.seleccionados())).subscribe({
      next: () => { this.saving.set(false); this.dialogRef.close(true); },
      error: (err) => {
        this.saving.set(false);
        this.serverError.set(err?.error?.detail ?? 'Error al asignar permisos');
      },
    });
  }
}
