import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { Usuario } from '../../../shared/models/usuario.model';

export interface UsuarioInput {
  nombre: string;
  apellidos: string;
  correo: string;
  telefono: string | null;
  rol_id: number;
  activo: boolean;
  password?: string;
}

@Injectable({ providedIn: 'root' })
export class UsuarioAdminService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/usuarios/`;

  list(search?: string): Observable<Usuario[]> {
    let params = new HttpParams();
    if (search) params = params.set('search', search);
    return this.http.get<Usuario[]>(this.url, { params });
  }

  create(data: UsuarioInput): Observable<Usuario> {
    return this.http.post<Usuario>(this.url, data);
  }

  update(id: number, data: Partial<UsuarioInput>): Observable<Usuario> {
    return this.http.patch<Usuario>(`${this.url}${id}/`, data);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}${id}/`);
  }
}
