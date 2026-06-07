import { ChangeDetectionStrategy, Component } from '@angular/core';

import { TipoLote } from '../../../../shared/models/tipo-lote.enum';
import { LotesList } from '../lotes-list/lotes-list';

@Component({
  selector: 'app-lotes-desarrollo-page',
  standalone: true,
  imports: [LotesList],
  template: `<app-lotes-list [tipoForzado]="tipo"></app-lotes-list>`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LotesDesarrolloPage {
  readonly tipo = TipoLote.Desarrollo;
}
