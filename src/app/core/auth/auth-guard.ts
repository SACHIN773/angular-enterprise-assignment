import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

// GUARD 1: Requires any authenticated valid session (Signals OR token payload rehydration)
export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated() || authService.hasValidLocalStorageToken()) {
    return true;
  }

  // Enforce redirection to login with the context fallback return URL query parameter
  return router.createUrlTree(['/login'], {
    queryParams: { returnUrl: state.url }
  });
};

// GUARD 2: Requires explicit admin role capabilities
export const adminGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Synchronously evaluate session validity metrics first
  const isAuth = authService.isAuthenticated() || authService.hasValidLocalStorageToken();

  if (isAuth && authService.role() === 'admin') {
    return true;
  }

  // Kick back unpermitted users to login page
  return router.createUrlTree(['/login']);
};