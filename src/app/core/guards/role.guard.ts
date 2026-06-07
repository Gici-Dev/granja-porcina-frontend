import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthService } from '../services/auth.service';
import { Role } from '../../shared/models/role.enum';

export const roleGuard: CanActivateFn = (route) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const rolesPermitidos = (route.data?.['roles'] ?? []) as Role[];

  if (!auth.isAuthenticated()) {
    return router.createUrlTree(['/login']);
  }

  if (rolesPermitidos.length === 0) {
    return true;
  }

  const usuario = auth.usuario();
  const rolUsuario = usuario?.rol.codigo as Role | undefined;

  if (rolUsuario && rolesPermitidos.includes(rolUsuario)) {
    return true;
  }

  return router.createUrlTree(['/403']);
};
