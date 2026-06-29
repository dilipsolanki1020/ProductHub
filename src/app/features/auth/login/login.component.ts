import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="login-page">
      <!-- Animated Background -->
      <div class="login-bg">
        <div class="bg-orb orb-1"></div>
        <div class="bg-orb orb-2"></div>
        <div class="bg-orb orb-3"></div>
      </div>

      <!-- Login Card -->
      <div class="login-card" role="main">
        <!-- Header -->
        <div class="login-header">
          <div class="login-logo">P</div>
          <h1 class="login-title">Welcome back</h1>
          <p class="login-subtitle">Sign in to your ProductHub admin panel</p>
        </div>

        <!-- Demo Credentials -->
        <div class="demo-badge" (click)="fillDemo()">
          <span class="demo-icon">💡</span>
          <span>Click to autofill demo credentials</span>
        </div>

        <!-- Form -->
        <form [formGroup]="form" (ngSubmit)="onSubmit()" class="login-form" novalidate>
          <!-- Username -->
          <div class="form-group">
            <label class="form-label" for="login-username">Username</label>
            <div class="input-wrap">
              <span class="input-icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z"/>
                </svg>
              </span>
              <input
                id="login-username"
                type="text"
                class="form-control pl-input"
                formControlName="username"
                placeholder="e.g. emilys"
                autocomplete="username"
                autocapitalize="none"
              />
            </div>
            @if (form.get('username')?.invalid && form.get('username')?.touched) {
              <div class="form-error">
                <span>⚠</span> Username is required
              </div>
            }
          </div>

          <!-- Password -->
          <div class="form-group">
            <label class="form-label" for="login-password">Password</label>
            <div class="input-wrap">
              <span class="input-icon">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                </svg>
              </span>
              <input
                id="login-password"
                [type]="showPassword() ? 'text' : 'password'"
                class="form-control pl-input"
                formControlName="password"
                placeholder="••••••••"
                autocomplete="current-password"
              />
              <button
                type="button"
                class="eye-btn"
                (click)="showPassword.update(v => !v)"
                [attr.aria-label]="showPassword() ? 'Hide password' : 'Show password'"
                id="toggle-password-btn"
              >
                {{ showPassword() ? '🙈' : '👁️' }}
              </button>
            </div>
            @if (form.get('password')?.invalid && form.get('password')?.touched) {
              <div class="form-error">
                <span>⚠</span> Password is required
              </div>
            }
          </div>

          <!-- Error Message -->
          @if (errorMessage()) {
            <div class="error-banner" role="alert">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>
              </svg>
              {{ errorMessage() }}
            </div>
          }

          <!-- Submit -->
          <button
            type="submit"
            class="btn btn-primary submit-btn"
            [disabled]="loading() || form.invalid"
            id="login-submit-btn"
          >
            @if (loading()) {
              <span class="btn-spinner"></span>
              Signing in…
            } @else {
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3"/>
              </svg>
              Sign In
            }
          </button>
        </form>

        <!-- Footer -->
        <p class="login-footer">
          Demo API: <a href="https://dummyjson.com" target="_blank" rel="noopener">DummyJSON</a>
        </p>
      </div>
    </div>
  `,
  styles: [`
    .login-page {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: var(--color-bg);
      position: relative;
      padding: 24px;
      overflow: hidden;
    }

    .login-bg {
      position: fixed;
      inset: 0;
      pointer-events: none;
      z-index: 0;
    }

    .bg-orb {
      position: absolute;
      border-radius: 50%;
      filter: blur(80px);
      opacity: 0.15;
    }

    .orb-1 {
      width: 500px;
      height: 500px;
      background: var(--color-primary);
      top: -20%;
      right: -10%;
      animation: gradientShift 8s ease-in-out infinite;
    }

    .orb-2 {
      width: 400px;
      height: 400px;
      background: #a855f7;
      bottom: -15%;
      left: -10%;
      animation: gradientShift 10s ease-in-out infinite reverse;
    }

    .orb-3 {
      width: 300px;
      height: 300px;
      background: #06b6d4;
      top: 40%;
      left: 30%;
      animation: pulse 6s ease-in-out infinite;
    }

    .login-card {
      position: relative;
      z-index: 1;
      width: 100%;
      max-width: 420px;
      background: rgba(26, 29, 39, 0.85);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-xl);
      padding: 40px;
      backdrop-filter: blur(24px);
      box-shadow: 0 32px 80px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(108, 99, 255, 0.1);
      animation: scaleIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    .login-header {
      text-align: center;
      margin-bottom: 28px;
    }

    .login-logo {
      width: 60px;
      height: 60px;
      background: var(--color-primary);
      border-radius: var(--radius-lg);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.75rem;
      font-weight: 900;
      color: #fff;
      margin: 0 auto 16px;
      box-shadow: var(--shadow-primary), 0 0 40px var(--color-primary-glow);
    }

    .login-title {
      font-size: 1.5rem;
      font-weight: 800;
      color: var(--color-text);
      letter-spacing: -0.02em;
      margin-bottom: 8px;
    }

    .login-subtitle {
      font-size: 0.875rem;
      color: var(--color-text-muted);
      margin: 0;
    }

    .demo-badge {
      display: flex;
      align-items: center;
      gap: 8px;
      background: var(--color-primary-subtle);
      border: 1px solid rgba(108, 99, 255, 0.2);
      border-radius: var(--radius-md);
      padding: 10px 14px;
      font-size: 0.8rem;
      color: var(--color-primary);
      cursor: pointer;
      margin-bottom: 24px;
      transition: all var(--transition-fast);

      &:hover {
        background: rgba(108, 99, 255, 0.15);
        border-color: var(--color-primary);
      }

      .demo-icon { font-size: 1rem; }
    }

    .login-form {
      display: flex;
      flex-direction: column;
      gap: 18px;
    }

    .input-wrap {
      position: relative;
      display: flex;
      align-items: center;
    }

    .input-icon {
      position: absolute;
      left: 13px;
      color: var(--color-text-faint);
      display: flex;
      pointer-events: none;
    }

    .pl-input {
      padding-left: 40px;
    }

    .eye-btn {
      position: absolute;
      right: 10px;
      background: none;
      border: none;
      cursor: pointer;
      padding: 4px;
      font-size: 1rem;
      line-height: 1;
      border-radius: 4px;
      transition: background var(--transition-fast);
      &:hover { background: var(--color-surface-hover); }
    }

    .error-banner {
      display: flex;
      align-items: center;
      gap: 8px;
      background: var(--color-danger-subtle);
      border: 1px solid rgba(239, 68, 68, 0.25);
      border-radius: var(--radius-md);
      padding: 12px 14px;
      color: var(--color-danger);
      font-size: 0.875rem;
    }

    .submit-btn {
      width: 100%;
      padding: 13px;
      font-size: 0.9375rem;
      margin-top: 4px;
    }

    .btn-spinner {
      width: 16px;
      height: 16px;
      border: 2px solid rgba(255, 255, 255, 0.3);
      border-top-color: #fff;
      border-radius: 50%;
      animation: spin 0.7s linear infinite;
    }

    .login-footer {
      text-align: center;
      margin-top: 24px;
      font-size: 0.75rem;
      color: var(--color-text-faint);

      a {
        color: var(--color-primary);
        text-decoration: none;
        &:hover { text-decoration: underline; }
      }
    }
  `],
})
export class LoginComponent {
  readonly #fb     = inject(FormBuilder);
  readonly #auth   = inject(AuthService);
  readonly #router = inject(Router);
  readonly #route  = inject(ActivatedRoute);

  readonly loading      = signal(false);
  readonly errorMessage = signal('');
  readonly showPassword = signal(false);

  readonly form = this.#fb.nonNullable.group({
    username: ['', [Validators.required]],
    password: ['', [Validators.required]],
  });

  fillDemo(): void {
    this.form.patchValue({ username: 'emilys', password: 'emilyspass' });
    this.form.markAsDirty();
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');

    this.#auth.login(this.form.getRawValue()).subscribe({
      next: () => {
        const returnUrl = this.#route.snapshot.queryParamMap.get('returnUrl') ?? '/dashboard';
        this.#router.navigateByUrl(returnUrl);
      },
      error: (err) => {
        this.loading.set(false);
        const msg = err?.error?.message ?? 'Invalid credentials. Try username: emilys / password: emilyspass';
        this.errorMessage.set(msg);
      },
      complete: () => this.loading.set(false),
    });
  }
}
