import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, switchMap, throwError } from 'rxjs';

import { AuthService } from '../services/auth.service';

let refrescando = false;

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const token = auth.accessToken();

  const esRutaPublica = req.url.includes('/auth/login')
    || req.url.includes('/auth/refresh')
    || req.url.includes('/auth/password-recovery')
    || req.url.includes('/auth/password-reset');

  const reqAuth = !esRutaPublica && token
    ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
    : req;

  return next(reqAuth).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 401 && !esRutaPublica && auth.refreshToken() && !refrescando) {
        refrescando = true;
        return auth.refrescarToken().pipe(
          switchMap(() => {
            refrescando = false;
            const nuevoToken = auth.accessToken();
            const reintento = req.clone({
              setHeaders: { Authorization: `Bearer ${nuevoToken}` },
            });
            return next(reintento);
          }),
          catchError((refreshErr) => {
            refrescando = false;
            auth.clearSession();
            router.navigate(['/login']);
            return throwError(() => refreshErr);
          }),
        );
      }
      return throwError(() => err);
    }),
  );
};
