import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { Rol } from '../../../shared/models/rol.model';

export interface RolInput {
  codigo: string;
  nombre: string;
  descripcion: string | null;
  activo: boolean;
}

export interface Permiso {
  id_permiso: number;
  codigo: string;
  modulo: string;
  descripcion: string | null;
}

@Injectable({ providedIn: 'root' })
export class RolAdminService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/roles/`;
  private readonly permisosUrl = `${environment.apiUrl}/permisos/`;

  listRoles(search?: string): Observable<Rol[]> {
    let params = new HttpParams();
    if (search) params = params.set('search', search);
    return this.http.get<Rol[]>(this.url, { params });
  }

  listPermisos(): Observable<Permiso[]> {
    return this.http.get<Permiso[]>(this.permisosUrl);
  }

  create(data: RolInput): Observable<Rol> {
    return this.http.post<Rol>(this.url, data);
  }

  update(id: number, data: RolInput): Observable<Rol> {
    return this.http.put<Rol>(`${this.url}${id}/`, data);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}${id}/`);
  }

  asignarPermisos(id: number, codigos: string[]): Observable<unknown> {
    return this.http.post(`${this.url}${id}/asignar-permisos/`, { codigos });
  }
}
