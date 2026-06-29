import { inject } from '@angular/core';
import { ResolveFn, Router } from '@angular/router';
import { catchError, EMPTY } from 'rxjs';
import { UserService } from '../services/user.service';
import { User } from '../models/user.model';

export const userResolver: ResolveFn<User> = (route) => {
  const userService = inject(UserService);
  const router      = inject(Router);
  const id          = Number(route.paramMap.get('id'));

  if (isNaN(id)) {
    router.navigate(['/users']);
    return EMPTY;
  }

  return userService.getById(id).pipe(
    catchError(() => {
      router.navigate(['/users']);
      return EMPTY;
    })
  );
};
