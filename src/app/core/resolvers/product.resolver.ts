import { inject } from '@angular/core';
import { ResolveFn, Router } from '@angular/router';
import { catchError, EMPTY } from 'rxjs';
import { ProductService } from '../services/product.service';
import { Product } from '../models/product.model';

export const productResolver: ResolveFn<Product> = (route) => {
  const productService = inject(ProductService);
  const router         = inject(Router);
  const id             = Number(route.paramMap.get('id'));

  if (isNaN(id)) {
    router.navigate(['/products']);
    return EMPTY;
  }

  return productService.getById(id).pipe(
    catchError(() => {
      router.navigate(['/products']);
      return EMPTY;
    })
  );
};
