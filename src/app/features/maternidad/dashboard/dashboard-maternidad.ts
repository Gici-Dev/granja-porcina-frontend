import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

import { DashboardMaternidad, ReportesMaternidadService } from '../services/reportes-maternidad.service';

@Component({
  selector: 'app-dashboard-maternidad',
  standalone: true,
  imports: [MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  templateUrl: './dashboard-maternidad.html',
  styleUrl: './dashboard-maternidad.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardMaternidadPage {
  private readonly service = inject(ReportesMaternidadService);

  readonly data = signal<DashboardMaternidad | null>(null);
  readonly loading = signal<boolean>(false);

  constructor() { this.cargar(); }

  cargar(): void {
    this.loading.set(true);
    this.service.dashboard().subscribe({
      next: (d) => { this.data.set(d); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }
}
