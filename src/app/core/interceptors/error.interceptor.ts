import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { ToastService } from '../services/toast.service';
import { AuthService } from '../services/auth.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const toast = inject(ToastService);
  const auth = inject(AuthService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) {
        auth.logout();
        router.navigate(['/login']);
        toast.show({ type: 'error', message: 'Session expired. Please log in again.' });
      } else if (error.status === 403) {
        toast.show({ type: 'error', message: 'You do not have permission to perform this action.' });
      } else if (error.status === 404) {
        toast.show({ type: 'warning', message: 'The requested resource was not found.' });
      } else if (error.status >= 500) {
        toast.show({ type: 'error', message: 'A server error occurred. Please try again later.' });
      } else if (error.status === 0) {
        toast.show({ type: 'error', message: 'Network error. Please check your connection.' });
      }

      return throwError(() => error);
    })
  );
};
