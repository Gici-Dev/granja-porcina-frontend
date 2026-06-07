import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { AuditLog } from '../../../shared/models/audit-log.model';

@Injectable({ providedIn: 'root' })
export class AuditLogService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/audit-log/`;

  list(filters?: { modulo?: string; accion?: string; usuario?: number }): Observable<AuditLog[]> {
    let params = new HttpParams();
    if (filters?.modulo) params = params.set('modulo', filters.modulo);
    if (filters?.accion) params = params.set('accion', filters.accion);
    if (filters?.usuario) params = params.set('usuario', String(filters.usuario));
    return this.http.get<AuditLog[]>(this.url, { params });
  }
}
