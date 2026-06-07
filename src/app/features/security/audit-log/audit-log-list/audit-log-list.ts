import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { combineLatest, startWith } from 'rxjs';

import { AuditLog } from '../../../../shared/models/audit-log.model';
import { AuditLogService } from '../../services/audit-log.service';

@Component({
  selector: 'app-audit-log-list',
  standalone: true,
  imports: [
    DatePipe, ReactiveFormsModule, MatTableModule, MatButtonModule, MatIconModule,
    MatFormFieldModule, MatInputModule, MatSelectModule, MatProgressSpinnerModule,
    MatTooltipModule,
  ],
  templateUrl: './audit-log-list.html',
  styleUrl: './audit-log-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AuditLogList {
  private readonly service = inject(AuditLogService);
  private readonly snack = inject(MatSnackBar);

  readonly items = signal<AuditLog[]>([]);
  readonly loading = signal<boolean>(false);

  readonly moduloCtrl = new FormControl<string>('', { nonNullable: true });
  readonly accionCtrl = new FormControl<string>('', { nonNullable: true });

  readonly columns = ['fecha', 'usuario', 'modulo', 'accion', 'entidad', 'ip'];
  readonly modulos = ['SECURITY', 'REPRODUCCION', 'MATERNIDAD', 'LOTES', 'ALIMENTACION', 'SANIDAD', 'VENTAS', 'TAREAS'];
  readonly acciones = ['CREATE', 'UPDATE', 'DELETE', 'LOGIN', 'LOGOUT'];

  constructor() {
    combineLatest([
      this.moduloCtrl.valueChanges.pipe(startWith('')),
      this.accionCtrl.valueChanges.pipe(startWith('')),
    ]).subscribe(([modulo, accion]) => {
      this.cargar({ modulo: modulo || undefined, accion: accion || undefined });
    });
  }

  cargar(filters: Parameters<AuditLogService['list']>[0]): void {
    this.loading.set(true);
    this.service.list(filters).subscribe({
      next: (data) => { this.items.set(data); this.loading.set(false); },
      error: () => { this.loading.set(false); this.snack.open('Error al cargar audit log', 'Cerrar', { duration: 3000 }); },
    });
  }

  accionColor(a: string): string {
    switch (a) {
      case 'CREATE': return 'bg-green-100 text-green-800';
      case 'UPDATE': return 'bg-blue-100 text-blue-800';
      case 'DELETE': return 'bg-red-100 text-red-800';
      case 'LOGIN': return 'bg-purple-100 text-purple-800';
      case 'LOGOUT': return 'bg-gray-200 text-gray-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  }
}
