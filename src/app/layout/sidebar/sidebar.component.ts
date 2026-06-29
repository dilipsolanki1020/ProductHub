import { Component, inject } from '@angular/core';
import { RouterModule, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AppStore } from '../../core/store/app.store';
import { AuthService } from '../../core/services/auth.service';
import { Router } from '@angular/router';

interface NavItem {
  label: string;
  icon: string;
  route: string;
  badge?: string;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule, RouterLink, RouterLinkActive],
  template: `
    <aside class="sidebar" [class.collapsed]="store.sidebarCollapsed()">
      <!-- Logo -->
      <div class="sidebar-header">
        <div class="logo">
          <div class="logo-icon">P</div>
          @if (!store.sidebarCollapsed()) {
            <div class="logo-text">
              <span class="logo-name">ProductHub</span>
              <span class="logo-tagline">Admin Panel</span>
            </div>
          }
        </div>
      </div>

      <!-- Navigation -->
      <nav class="sidebar-nav" aria-label="Main navigation">
        <ul class="nav-list">
          @for (item of navItems; track item.route) {
            <li>
              <a
                [routerLink]="item.route"
                routerLinkActive="active"
                class="nav-item"
                [title]="store.sidebarCollapsed() ? item.label : ''"
                [id]="'nav-' + item.route.replace('/', '')"
              >
                <span class="nav-icon" aria-hidden="true">{{ item.icon }}</span>
                @if (!store.sidebarCollapsed()) {
                  <span class="nav-label">{{ item.label }}</span>
                  @if (item.badge) {
                    <span class="nav-badge">{{ item.badge }}</span>
                  }
                }
              </a>
            </li>
          }
        </ul>
      </nav>

      <!-- Bottom section -->
      <div class="sidebar-footer">
        @if (store.currentUser(); as user) {
          <div class="sidebar-user" [class.collapsed]="store.sidebarCollapsed()">
            <div class="avatar avatar-md avatar-placeholder">
              {{ getUserInitials(user.firstName, user.lastName) }}
            </div>
            @if (!store.sidebarCollapsed()) {
              <div class="user-info">
                <div class="user-name">{{ user.firstName }} {{ user.lastName }}</div>
                <div class="user-role badge badge-{{ getRoleBadge(user.role) }}">{{ user.role }}</div>
              </div>
              <button
                class="logout-btn"
                (click)="logout()"
                title="Logout"
                id="sidebar-logout-btn"
                aria-label="Logout"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>
                </svg>
              </button>
            }
          </div>
        }
      </div>
    </aside>
  `,
  styles: [`
    .sidebar {
      width: var(--sidebar-width);
      height: 100vh;
      background: var(--color-surface);
      border-right: 1px solid var(--color-border);
      display: flex;
      flex-direction: column;
      position: sticky;
      top: 0;
      flex-shrink: 0;
      transition: width var(--transition-base);
      overflow: hidden;
      z-index: 50;

      &.collapsed {
        width: var(--sidebar-collapsed-width);
      }
    }

    .sidebar-header {
      padding: 20px 16px;
      border-bottom: 1px solid var(--color-border);
      flex-shrink: 0;
    }

    .logo {
      display: flex;
      align-items: center;
      gap: 12px;
      min-height: 40px;
    }

    .logo-icon {
      width: 36px;
      height: 36px;
      background: var(--color-primary);
      border-radius: var(--radius-md);
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 800;
      font-size: 1rem;
      color: #fff;
      flex-shrink: 0;
      box-shadow: var(--shadow-primary);
      animation: glowPulse 3s ease-in-out infinite;
    }

    .logo-text { min-width: 0; }

    .logo-name {
      display: block;
      font-weight: 800;
      font-size: 1rem;
      color: var(--color-text);
      letter-spacing: -0.02em;
    }

    .logo-tagline {
      display: block;
      font-size: 0.65rem;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--color-text-faint);
    }

    .sidebar-nav {
      flex: 1;
      overflow-y: auto;
      overflow-x: hidden;
      padding: 12px 10px;

      &::-webkit-scrollbar { width: 3px; }
    }

    .nav-list {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .nav-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 12px;
      border-radius: var(--radius-md);
      color: var(--color-text-muted);
      font-size: 0.875rem;
      font-weight: 500;
      transition: all var(--transition-fast);
      text-decoration: none;
      white-space: nowrap;
      position: relative;

      &:hover {
        background: var(--color-surface-raised);
        color: var(--color-text);
      }

      &.active {
        background: var(--color-primary-subtle);
        color: var(--color-primary);
        font-weight: 600;

        .nav-icon { filter: none; }

        &::before {
          content: '';
          position: absolute;
          left: 0;
          top: 6px;
          bottom: 6px;
          width: 3px;
          background: var(--color-primary);
          border-radius: 0 3px 3px 0;
        }
      }
    }

    .nav-icon {
      font-size: 1.1rem;
      width: 22px;
      text-align: center;
      flex-shrink: 0;
    }

    .nav-label { flex: 1; }

    .nav-badge {
      font-size: 0.65rem;
      font-weight: 700;
      background: var(--color-danger);
      color: #fff;
      padding: 2px 6px;
      border-radius: var(--radius-full);
    }

    .sidebar-footer {
      border-top: 1px solid var(--color-border);
      padding: 14px 10px;
      flex-shrink: 0;
    }

    .sidebar-user {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 8px;
      border-radius: var(--radius-md);
      transition: background var(--transition-fast);

      &:hover { background: var(--color-surface-raised); }

      &.collapsed { justify-content: center; }
    }

    .avatar-placeholder {
      width: 36px;
      height: 36px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      background: var(--color-primary-subtle);
      color: var(--color-primary);
      font-weight: 700;
      font-size: 0.8rem;
      flex-shrink: 0;
    }

    .user-info { flex: 1; min-width: 0; overflow: hidden; }

    .user-name {
      font-size: 0.8rem;
      font-weight: 600;
      color: var(--color-text);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .user-role {
      display: inline-block;
      margin-top: 3px;
      font-size: 0.6rem;
      padding: 1px 7px;
    }

    .logout-btn {
      background: none;
      border: none;
      color: var(--color-text-faint);
      cursor: pointer;
      padding: 6px;
      border-radius: var(--radius-sm);
      display: flex;
      transition: all var(--transition-fast);
      flex-shrink: 0;

      &:hover {
        background: var(--color-danger-subtle);
        color: var(--color-danger);
      }
    }
  `],
})
export class SidebarComponent {
  readonly store = inject(AppStore);
  readonly #auth = inject(AuthService);
  readonly #router = inject(Router);

  readonly navItems: NavItem[] = [
    { label: 'Dashboard',     icon: '⊞',  route: '/dashboard' },
    { label: 'Products',      icon: '📦', route: '/products' },
    { label: 'Users',         icon: '👥', route: '/users' },
    { label: 'Analytics',     icon: '📊', route: '/analytics' },
    { label: 'Notifications', icon: '🔔', route: '/notifications' },
    { label: 'Settings',      icon: '⚙️', route: '/settings' },
  ];

  getUserInitials(first: string, last: string): string {
    return `${first?.[0] ?? ''}${last?.[0] ?? ''}`.toUpperCase();
  }

  getRoleBadge(role: string): string {
    const map: Record<string, string> = {
      admin: 'danger',
      moderator: 'warning',
      user: 'muted',
    };
    return map[role] ?? 'muted';
  }

  logout(): void {
    this.#auth.logout();
    this.#router.navigate(['/login']);
  }
}
