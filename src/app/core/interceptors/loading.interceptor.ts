import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { finalize } from 'rxjs';
import { AppStore } from '../store/app.store';

export const loadingInterceptor: HttpInterceptorFn = (req, next) => {
  const store = inject(AppStore);

  // Skip loading indicator for search requests (they handle their own state)
  const skipLoading = req.headers.has('X-Skip-Loading');
  if (skipLoading) {
    return next(req.clone({ headers: req.headers.delete('X-Skip-Loading') }));
  }

  store.startLoading();

  return next(req).pipe(
    finalize(() => store.stopLoading())
  );
};
