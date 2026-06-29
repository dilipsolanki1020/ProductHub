import { Routes } from '@angular/router';
import { authGuard, noAuthGuard } from './core/guards/auth.guard';
import { canDeactivateGuard } from './core/guards/can-deactivate.guard';
import { productResolver } from './core/resolvers/product.resolver';
import { userResolver } from './core/resolvers/user.resolver';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full',
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login.component').then(m => m.LoginComponent),
    canActivate: [noAuthGuard],
    title: 'ProductHub — Login',
  },
  {
    path: '',
    loadComponent: () =>
      import('./layout/shell/shell.component').then(m => m.ShellComponent),
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/dashboard.component').then(m => m.DashboardComponent),
        title: 'Dashboard — ProductHub',
      },
      // ─── Products ───────────────────────────────────────────────────────
      {
        path: 'products',
        loadComponent: () =>
          import('./features/products/product-list/product-list.component').then(m => m.ProductListComponent),
        title: 'Products — ProductHub',
      },
      {
        path: 'products/new',
        loadComponent: () =>
          import('./features/products/product-form/product-form.component').then(m => m.ProductFormComponent),
        canDeactivate: [canDeactivateGuard],
        title: 'Add Product — ProductHub',
      },
      {
        path: 'products/:id',
        loadComponent: () =>
          import('./features/products/product-detail/product-detail.component').then(m => m.ProductDetailComponent),
        resolve: { product: productResolver },
        title: 'Product Detail — ProductHub',
      },
      {
        path: 'products/:id/edit',
        loadComponent: () =>
          import('./features/products/product-form/product-form.component').then(m => m.ProductFormComponent),
        resolve: { product: productResolver },
        canDeactivate: [canDeactivateGuard],
        title: 'Edit Product — ProductHub',
      },
      // ─── Users ──────────────────────────────────────────────────────────
      {
        path: 'users',
        loadComponent: () =>
          import('./features/users/user-list/user-list.component').then(m => m.UserListComponent),
        title: 'Users — ProductHub',
      },
      {
        path: 'users/:id',
        loadComponent: () =>
          import('./features/users/user-profile/user-profile.component').then(m => m.UserProfileComponent),
        resolve: { user: userResolver },
        title: 'User Profile — ProductHub',
      },
      // ─── Analytics ──────────────────────────────────────────────────────
      {
        path: 'analytics',
        loadComponent: () =>
          import('./features/analytics/analytics.component').then(m => m.AnalyticsComponent),
        title: 'Analytics — ProductHub',
      },
      // ─── Notifications ──────────────────────────────────────────────────
      {
        path: 'notifications',
        loadComponent: () =>
          import('./features/notifications/notifications.component').then(m => m.NotificationsComponent),
        title: 'Notifications — ProductHub',
      },
      // ─── Settings ───────────────────────────────────────────────────────
      {
        path: 'settings',
        loadComponent: () =>
          import('./features/settings/settings.component').then(m => m.SettingsComponent),
        title: 'Settings — ProductHub',
      },
    ],
  },
  {
    path: '**',
    redirectTo: 'dashboard',
  },
];
