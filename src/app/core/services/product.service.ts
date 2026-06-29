import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, map, shareReplay, tap, retry, catchError, throwError } from 'rxjs';
import { Product, ProductsResponse, ProductFormData, Category } from '../models/product.model';
import { AppStore } from '../store/app.store';
import { ToastService } from './toast.service';

@Injectable({ providedIn: 'root' })
export class ProductService {
  readonly #http  = inject(HttpClient);
  readonly #store = inject(AppStore);
  readonly #toast = inject(ToastService);
  readonly #base  = 'https://dummyjson.com';

  // Cached category list — only fetched once
  readonly #categories$ = this.#http
    .get<Category[]>(`${this.#base}/products/categories`)
    .pipe(
      retry(2),
      tap(cats => this.#store.categories.set(cats)),
      shareReplay(1)
    );

  getAll(limit = 20, skip = 0): Observable<ProductsResponse> {
    const params = new HttpParams()
      .set('limit', limit)
      .set('skip', skip);

    return this.#http
      .get<ProductsResponse>(`${this.#base}/products`, { params })
      .pipe(retry(2), catchError(e => throwError(() => e)));
  }

  getById(id: number): Observable<Product> {
    return this.#http
      .get<Product>(`${this.#base}/products/${id}`)
      .pipe(retry(2));
  }

  search(q: string, limit = 20, skip = 0): Observable<ProductsResponse> {
    const params = new HttpParams()
      .set('q', q)
      .set('limit', limit)
      .set('skip', skip);

    const headers = new HttpHeaders({ 'X-Skip-Loading': '1' });

    return this.#http
      .get<ProductsResponse>(`${this.#base}/products/search`, { params, headers })
      .pipe(retry(1));
  }

  getByCategory(slug: string, limit = 20, skip = 0): Observable<ProductsResponse> {
    const params = new HttpParams()
      .set('limit', limit)
      .set('skip', skip);

    return this.#http
      .get<ProductsResponse>(`${this.#base}/products/category/${slug}`, { params })
      .pipe(retry(2));
  }

  getCategories(): Observable<Category[]> {
    return this.#categories$;
  }

  create(data: ProductFormData): Observable<Product> {
    return this.#http
      .post<Product>(`${this.#base}/products/add`, data)
      .pipe(
        tap(product => {
          this.#toast.success(`"${product.title}" has been created successfully.`);
          this.#store.addNotification({
            type: 'product_updated',
            title: 'Product Created',
            message: `"${product.title}" was added to the catalog.`,
            link: `/products/${product.id}`,
          });
        })
      );
  }

  update(id: number, data: Partial<ProductFormData>): Observable<Product> {
    return this.#http
      .put<Product>(`${this.#base}/products/${id}`, data)
      .pipe(
        tap(product => {
          this.#toast.success(`"${product.title}" has been updated.`);
          this.#store.addNotification({
            type: 'product_updated',
            title: 'Product Updated',
            message: `"${product.title}" pricing or details were updated.`,
            link: `/products/${product.id}`,
          });
        })
      );
  }

  delete(id: number): Observable<Product> {
    return this.#http
      .delete<Product>(`${this.#base}/products/${id}`)
      .pipe(
        tap(product => {
          this.#toast.warning(`"${product.title}" has been deleted.`);
        })
      );
  }

  // ── Utility ──────────────────────────────────────────────────────────────
  getAllForDashboard(): Observable<ProductsResponse> {
    const params = new HttpParams().set('limit', 0);
    return this.#http
      .get<ProductsResponse>(`${this.#base}/products`, { params })
      .pipe(
        retry(2),
        map(res => ({
          ...res,
          products: res.products,
        }))
      );
  }
}
