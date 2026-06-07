import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';

import { Parto } from '../../../../shared/models/parto.model';
import { CerdaService } from '../../../reproduccion/services/cerda.service';
import { PartoService } from '../../services/parto.service';
import { PartoFormDialog } from '../parto-form-dialog/parto-form-dialog';

@Component({
  selector: 'app-partos-list',
  standalone: true,
  imports: [
    DatePipe, MatTableModule, MatButtonModule, MatIconModule,
    MatProgressSpinnerModule, MatDialogModule, MatTooltipModule,
  ],
  templateUrl: './partos-list.html',
  styleUrl: './partos-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PartosList {
  private readonly service = inject(PartoService);
  private readonly cerdaService = inject(CerdaService);
  private readonly dialog = inject(MatDialog);
  private readonly snack = inject(MatSnackBar);

  readonly items = signal<Parto[]>([]);
  readonly cerdaMap = signal<Map<number, string>>(new Map());
  readonly loading = signal<boolean>(false);
  readonly columns = ['fecha', 'cerda', 'vivos', 'muertos', 'momias', 'peso_prom', 'alertas', 'duracion'];

  constructor() {
    this.cerdaService.list({ ordering: 'chapeta' }).subscribe({
      next: (data) => {
        const m = new Map<number, string>();
        for (const c of data) m.set(c.id_cerda, c.chapeta);
        this.cerdaMap.set(m);
      },
    });
    this.cargar();
  }

  cerdaChapeta(p: Parto): string { return this.cerdaMap().get(p.cerda) ?? `#${p.cerda}`; }

  cargar(): void {
    this.loading.set(true);
    this.service.list().subscribe({
      next: (data) => { this.items.set(data); this.loading.set(false); },
      error: () => { this.loading.set(false); this.snack.open('Error al cargar partos', 'Cerrar', { duration: 3000 }); },
    });
  }

  abrirCrear(): void {
    const ref = this.dialog.open<PartoFormDialog, void, Parto>(PartoFormDialog, { width: '760px' });
    ref.afterClosed().subscribe((r) => {
      if (r) {
        this.snack.open(`Parto registrado · ${r.lechones_nacidos_vivos} vivos · Camada creada automáticamente`, 'Cerrar', { duration: 4000 });
        this.cargar();
      }
    });
  }
}
