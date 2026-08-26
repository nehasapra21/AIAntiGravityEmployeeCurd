import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { map, of, switchMap } from 'rxjs';

export const adminGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const checkAdminRole = (user: any) => {
    if (user && user.role?.toLowerCase() === 'admin') {
      return true;
    }
    // Redirect to /employees if not admin
    return router.createUrlTree(['/employees']);
  };

  if (authService.currentUserValue) {
    return checkAdminRole(authService.currentUserValue);
  }

  return authService.checkAuthentication().pipe(
    map(user => {
      if (!user) {
        return router.createUrlTree(['/login']);
      }
      return checkAdminRole(user);
    })
  );
};
