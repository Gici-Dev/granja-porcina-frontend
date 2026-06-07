import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';

import { FarmacoService, StockBajoFarmacoItem } from '../../services/farmaco.service';

@Component({
  selector: 'app-stock-bajo-farmacos',
  standalone: true,
  imports: [MatTableModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  templateUrl: './stock-bajo-farmacos.html',
  styleUrl: './stock-bajo-farmacos.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StockBajoFarmacos {
  private readonly service = inject(FarmacoService);

  readonly items = signal<StockBajoFarmacoItem[]>([]);
  readonly loading = signal<boolean>(false);
  readonly columns = ['codigo', 'nombre', 'categoria', 'actual', 'minimo', 'deficit'];

  constructor() { this.cargar(); }

  cargar(): void {
    this.loading.set(true);
    this.service.stockBajo().subscribe({
      next: (r) => { this.items.set(r.items); this.loading.set(false); },
      error: () => this.loading.set(false),
    });
  }
}
