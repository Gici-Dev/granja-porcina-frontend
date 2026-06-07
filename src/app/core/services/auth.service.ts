import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

import { environment } from '../../../environments/environment';
import { AuthResponse, LoginRequest, Usuario } from '../../shared/models/usuario.model';
import { Role } from '../../shared/models/role.enum';

const STORAGE_KEYS = {
  access: 'accessToken',
  refresh: 'refreshToken',
  usuario: 'usuario',
} as const;

interface RefreshResponse {
  access: string;
  refresh?: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/auth`;
  private readonly usuariosUrl = `${environment.apiUrl}/usuarios`;

  private readonly _usuario = signal<Usuario | null>(this.loadUsuario());
  private readonly _accessToken = signal<string | null>(localStorage.getItem(STORAGE_KEYS.access));
  private readonly _refreshToken = signal<string | null>(localStorage.getItem(STORAGE_KEYS.refresh));

  readonly usuario = this._usuario.asReadonly();
  readonly accessToken = this._accessToken.asReadonly();
  readonly refreshToken = this._refreshToken.asReadonly();
  readonly isAuthenticated = computed(() => this._usuario() !== null && this._accessToken() !== null);

  login(payload: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login/`, payload).pipe(
      tap((response) => this.saveSession(response)),
    );
  }

  refrescarToken(): Observable<RefreshResponse> {
    const refresh = this._refreshToken();
    if (!refresh) throw new Error('No hay refresh token');
    return this.http.post<RefreshResponse>(`${this.apiUrl}/refresh/`, { refresh }).pipe(
      tap((r) => {
        localStorage.setItem(STORAGE_KEYS.access, r.access);
        this._accessToken.set(r.access);
        if (r.refresh) {
          localStorage.setItem(STORAGE_KEYS.refresh, r.refresh);
          this._refreshToken.set(r.refresh);
        }
      }),
    );
  }

  obtenerMiPerfil(): Observable<Usuario> {
    return this.http.get<Usuario>(`${this.usuariosUrl}/me/`).pipe(
      tap((u) => {
        localStorage.setItem(STORAGE_KEYS.usuario, JSON.stringify(u));
        this._usuario.set(u);
      }),
    );
  }

  cambiarPassword(passwordActual: string, passwordNueva: string): Observable<unknown> {
    return this.http.post(`${this.apiUrl}/password-change/`, {
      password_actual: passwordActual,
      password_nueva: passwordNueva,
    });
  }

  solicitarRecuperacion(correo: string): Observable<unknown> {
    return this.http.post(`${this.apiUrl}/password-recovery/`, { correo });
  }

  confirmarReset(token: string, passwordNueva: string): Observable<unknown> {
    return this.http.post(`${this.apiUrl}/password-reset/`, {
      token,
      password_nueva: passwordNueva,
    });
  }

  logout(): void {
    const refresh = this._refreshToken();
    if (refresh) {
      this.http.post(`${this.apiUrl}/logout/`, { refresh }).subscribe({
        error: () => undefined,
      });
    }
    this.clearSession();
  }

  hasPermission(permiso: string): boolean {
    const u = this._usuario();
    if (!u) return false;
    if (u.rol.codigo === Role.Admin) return true;
    return u.permisos.includes(permiso);
  }

  hasRole(role: Role): boolean {
    return this._usuario()?.rol.codigo === role;
  }

  clearSession(): void {
    localStorage.removeItem(STORAGE_KEYS.access);
    localStorage.removeItem(STORAGE_KEYS.refresh);
    localStorage.removeItem(STORAGE_KEYS.usuario);
    this._accessToken.set(null);
    this._refreshToken.set(null);
    this._usuario.set(null);
  }

  private saveSession(response: AuthResponse): void {
    localStorage.setItem(STORAGE_KEYS.access, response.access);
    localStorage.setItem(STORAGE_KEYS.refresh, response.refresh);
    localStorage.setItem(STORAGE_KEYS.usuario, JSON.stringify(response.usuario));
    this._accessToken.set(response.access);
    this._refreshToken.set(response.refresh);
    this._usuario.set(response.usuario);
  }

  private loadUsuario(): Usuario | null {
    const raw = localStorage.getItem(STORAGE_KEYS.usuario);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as Usuario;
    } catch {
      return null;
    }
  }
}
