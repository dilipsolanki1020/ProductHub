import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, retry, tap } from 'rxjs';
import { User, UsersResponse } from '../models/user.model';
import { AppStore } from '../store/app.store';
import { ToastService } from './toast.service';

@Injectable({ providedIn: 'root' })
export class UserService {
  readonly #http  = inject(HttpClient);
  readonly #store = inject(AppStore);
  readonly #toast = inject(ToastService);
  readonly #base  = 'https://dummyjson.com';

  getAll(limit = 20, skip = 0, sortBy?: string, order: 'asc' | 'desc' = 'asc'): Observable<UsersResponse> {
    let params = new HttpParams()
      .set('limit', limit)
      .set('skip', skip);

    if (sortBy) {
      params = params.set('sortBy', sortBy).set('order', order);
    }

    return this.#http
      .get<UsersResponse>(`${this.#base}/users`, { params })
      .pipe(retry(2));
  }

  getById(id: number): Observable<User> {
    return this.#http
      .get<User>(`${this.#base}/users/${id}`)
      .pipe(retry(2));
  }

  search(q: string, limit = 20, skip = 0): Observable<UsersResponse> {
    const params = new HttpParams()
      .set('q', q)
      .set('limit', limit)
      .set('skip', skip);

    return this.#http
      .get<UsersResponse>(`${this.#base}/users/search`, { params })
      .pipe(retry(1));
  }

  getAllForDashboard(): Observable<UsersResponse> {
    const params = new HttpParams().set('limit', 0);
    return this.#http
      .get<UsersResponse>(`${this.#base}/users`, { params })
      .pipe(retry(2));
  }

  create(data: Partial<User>): Observable<User> {
    return this.#http
      .post<User>(`${this.#base}/users/add`, data)
      .pipe(
        tap(user => {
          this.#toast.success(`User "${user.firstName} ${user.lastName}" created.`);
          this.#store.addNotification({
            type: 'user_created',
            title: 'New User Created',
            message: `${user.firstName} ${user.lastName} joined the platform.`,
            link: `/users/${user.id}`,
          });
        })
      );
  }

  update(id: number, data: Partial<User>): Observable<User> {
    return this.#http
      .put<User>(`${this.#base}/users/${id}`, data)
      .pipe(tap(() => this.#toast.success('User profile updated.')));
  }

  delete(id: number): Observable<User> {
    return this.#http
      .delete<User>(`${this.#base}/users/${id}`)
      .pipe(tap(user => this.#toast.warning(`User "${user.firstName} ${user.lastName}" deleted.`)));
  }
}
