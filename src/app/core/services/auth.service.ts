import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, catchError, throwError } from 'rxjs';
import { Router } from '@angular/router';
import { AppStore } from '../store/app.store';
import { LoginRequest, AuthUser, StoredAuth } from '../models/auth.model';
import { User } from '../models/user.model';

const STORAGE_KEYS = {
  ACCESS_TOKEN: 'ph_access_token',
  REFRESH_TOKEN: 'ph_refresh_token',
  USER: 'ph_user',
} as const;

@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly #http   = inject(HttpClient);
  readonly #router = inject(Router);
  readonly #store  = inject(AppStore);
  readonly #baseUrl = 'https://dummyjson.com';

  constructor() {
    this.#restoreSession();
  }

  login(credentials: LoginRequest): Observable<AuthUser> {
    return this.#http
      .post<AuthUser>(`${this.#baseUrl}/auth/login`, credentials)
      .pipe(
        tap(response => this.#storeAuth(response)),
        catchError(err => throwError(() => err))
      );
  }

  refreshToken(): Observable<AuthUser> {
    const refreshToken = localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
    return this.#http
      .post<AuthUser>(`${this.#baseUrl}/auth/refresh`, {
        refreshToken,
        expiresInMins: 30,
      })
      .pipe(tap(response => this.#storeAuth(response)));
  }

  getAuthUser(): Observable<User> {
    return this.#http.get<User>(`${this.#baseUrl}/auth/me`);
  }

  logout(): void {
    localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.USER);
    this.#store.currentUser.set(null);
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
  }

  getToken(): string | null {
    return localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
  }

  getCurrentUser(): User | null {
    return this.#store.currentUser();
  }

  #storeAuth(auth: AuthUser): void {
    localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, auth.accessToken);
    localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, auth.refreshToken);

    // Extract user fields (exclude tokens)
    const { accessToken, refreshToken, ...user } = auth;
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));

    this.#store.currentUser.set(user as User);
  }

  #restoreSession(): void {
    const userJson = localStorage.getItem(STORAGE_KEYS.USER);
    const token    = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);

    if (userJson && token) {
      try {
        const user = JSON.parse(userJson) as User;
        this.#store.currentUser.set(user);
      } catch {
        this.logout();
      }
    }
  }
}
