import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';

import { PlantillaCalendario } from '../../../../shared/models/sanidad.models';
import { ETAPA_CALENDARIO_LABEL } from '../../../../shared/models/sanidad-enums';
import { ConfirmDialog, ConfirmDialogData } from '../../../../shared/components/confirm-dialog/confirm-dialog';
import { Farmaco } from '../../../../shared/models/farmaco.model';
import { FarmacoService } from '../../services/farmaco.service';
import { CalendarioSanitarioService } from '../../services/calendario-sanitario.service';
import { PlantillaFormDialog, PlantillaFormDialogData } from '../plantilla-form-dialog/plantilla-form-dialog';

@Component({
  selector: 'app-plantillas-list',
  standalone: true,
  imports: [
    MatTableModule, MatButtonModule, MatIconModule,
    MatProgressSpinnerModule, MatDialogModule, MatTooltipModule,
  ],
  templateUrl: './plantillas-list.html',
  styleUrl: './plantillas-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlantillasList {
  private readonly service = inject(CalendarioSanitarioService);
  private readonly farmacoService = inject(FarmacoService);
  private readonly dialog = inject(MatDialog);
  private readonly snack = inject(MatSnackBar);

  readonly items = signal<PlantillaCalendario[]>([]);
  readonly farmacoMap = signal<Map<number, string>>(new Map());
  readonly loading = signal<boolean>(false);
  readonly columns = ['codigo', 'nombre', 'etapa', 'farmaco', 'dias', 'estado', 'acciones'];

  constructor() {
    this.farmacoService.list(undefined, 'codigo').subscribe({
      next: (farmacos) => {
        const m = new Map<number, string>();
        for (const f of farmacos) m.set(f.id_farmaco, `${f.codigo} — ${f.nombre_comercial}`);
        this.farmacoMap.set(m);
      },
    });
    this.cargar();
  }

  etapaLabel(p: PlantillaCalendario): string { return ETAPA_CALENDARIO_LABEL[p.etapa_objetivo]; }
  farmacoLabel(p: PlantillaCalendario): string {
    if (!p.farmaco) return '—';
    return this.farmacoMap().get(p.farmaco) ?? `#${p.farmaco}`;
  }

  cargar(): void {
    this.loading.set(true);
    this.service.listPlantillas().subscribe({
      next: (data) => { this.items.set(data); this.loading.set(false); },
      error: () => { this.loading.set(false); this.snack.open('Error al cargar plantillas', 'Cerrar', { duration: 3000 }); },
    });
  }

  abrirCrear(): void {
    const ref = this.dialog.open<PlantillaFormDialog, PlantillaFormDialogData, PlantillaCalendario>(
      PlantillaFormDialog, { width: '640px', data: { mode: 'create' } },
    );
    ref.afterClosed().subscribe((r) => {
      if (r) { this.snack.open('Plantilla creada', 'Cerrar', { duration: 2500 }); this.cargar(); }
    });
  }

  abrirEditar(p: PlantillaCalendario): void {
    const ref = this.dialog.open<PlantillaFormDialog, PlantillaFormDialogData, PlantillaCalendario>(
      PlantillaFormDialog, { width: '640px', data: { mode: 'edit', plantilla: p } },
    );
    ref.afterClosed().subscribe((r) => {
      if (r) { this.snack.open('Plantilla actualizada', 'Cerrar', { duration: 2500 }); this.cargar(); }
    });
  }

  confirmarEliminar(p: PlantillaCalendario): void {
    const data: ConfirmDialogData = {
      title: 'Eliminar plantilla',
      message: `¿Eliminar la plantilla "${p.nombre}"?`,
      confirmText: 'Eliminar', variant: 'danger',
    };
    const ref = this.dialog.open<ConfirmDialog, ConfirmDialogData, boolean>(ConfirmDialog, { width: '420px', data });
    ref.afterClosed().subscribe((ok) => {
      if (ok) {
        this.service.deletePlantilla(p.id_plantilla).subscribe({
          next: () => { this.snack.open('Plantilla eliminada', 'Cerrar', { duration: 2500 }); this.cargar(); },
          error: (err) => this.snack.open(err?.error?.detail ?? 'No se pudo eliminar', 'Cerrar', { duration: 4000 }),
        });
      }
    });
  }
}
