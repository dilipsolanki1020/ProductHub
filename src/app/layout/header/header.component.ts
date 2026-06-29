import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AppStore } from '../../core/store/app.store';
import { Router } from '@angular/router';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <header class="header">
      <!-- Left: Toggle + Breadcrumb -->
      <div class="header-left">
        <button
          class="toggle-btn"
          (click)="store.toggleSidebar()"
          aria-label="Toggle sidebar"
          id="sidebar-toggle-btn"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M3 6h18M3 12h18M3 18h18"/>
          </svg>
        </button>

        <div class="breadcrumb" aria-label="Breadcrumb">
          <span class="breadcrumb-home">ProductHub</span>
          @for (crumb of breadcrumbs(); track crumb) {
            <span class="breadcrumb-sep" aria-hidden="true">›</span>
            <span class="breadcrumb-item">{{ crumb }}</span>
          }
        </div>
      </div>

      <!-- Right: Global Search + Notifications + Theme + User -->
      <div class="header-right">
        <!-- Global Search Trigger -->
        <button
          class="search-trigger"
          (click)="openGlobalSearch()"
          id="global-search-btn"
          aria-label="Open global search"
          title="Global search (Ctrl+K)"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
          </svg>
          <span class="search-placeholder">Search…</span>
          <kbd class="search-kbd">Ctrl K</kbd>
        </button>

        <!-- Theme Toggle -->
        <button
          class="icon-btn"
          (click)="store.toggleTheme()"
          [title]="store.theme() === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'"
          id="theme-toggle-btn"
          aria-label="Toggle theme"
        >
          {{ store.theme() === 'dark' ? '☀️' : '🌙' }}
        </button>

        <!-- Notifications Bell -->
        <button
          class="icon-btn notifications-btn"
          (click)="goToNotifications()"
          id="notifications-btn"
          aria-label="Notifications"
          [title]="store.unreadCount() + ' unread notifications'"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M15 17h5l-1.405-1.405A2.032 2.032 0 0 1 18 14.158V11a6.002 6.002 0 0 0-4-5.659V5a2 2 0 1 0-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 1 1-6 0v-1m6 0H9"/>
          </svg>
          @if (store.unreadCount() > 0) {
            <span class="notif-badge" aria-label="{{ store.unreadCount() }} unread">
              {{ store.unreadCount() > 9 ? '9+' : store.unreadCount() }}
            </span>
          }
        </button>

        <!-- Global Loading Bar -->
        @if (store.isLoading()) {
          <div class="loading-indicator" role="status" aria-label="Loading"></div>
        }
      </div>
    </header>

    <!-- Global Search Overlay -->
  `,
  styles: [`
    .header {
      height: 60px;
      background: var(--color-surface);
      border-bottom: 1px solid var(--color-border);
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 24px;
      position: sticky;
      top: 0;
      z-index: 40;
      backdrop-filter: blur(10px);
    }

    .header-left, .header-right {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .toggle-btn {
      background: none;
      border: none;
      color: var(--color-text-muted);
      cursor: pointer;
      padding: 8px;
      border-radius: var(--radius-md);
      display: flex;
      align-items: center;
      transition: all var(--transition-fast);
      &:hover { background: var(--color-surface-raised); color: var(--color-text); }
    }

    .breadcrumb {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 0.8rem;
    }

    .breadcrumb-home {
      font-weight: 700;
      color: var(--color-text-muted);
      font-size: 0.8rem;
    }

    .breadcrumb-sep { color: var(--color-text-faint); }

    .breadcrumb-item {
      color: var(--color-text);
      font-weight: 500;
      text-transform: capitalize;
    }

    .search-trigger {
      display: flex;
      align-items: center;
      gap: 8px;
      background: var(--color-surface-raised);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-md);
      color: var(--color-text-muted);
      padding: 7px 14px;
      font-size: 0.8rem;
      cursor: pointer;
      transition: all var(--transition-fast);
      min-width: 180px;

      &:hover {
        border-color: var(--color-primary);
        color: var(--color-text);
      }

      .search-placeholder { flex: 1; text-align: left; }
    }

    .search-kbd {
      font-size: 0.65rem;
      background: var(--color-surface-hover);
      border: 1px solid var(--color-border);
      border-radius: 4px;
      padding: 2px 6px;
      font-family: inherit;
      color: var(--color-text-faint);
      white-space: nowrap;
    }

    .icon-btn {
      background: none;
      border: none;
      color: var(--color-text-muted);
      cursor: pointer;
      padding: 8px;
      border-radius: var(--radius-md);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1rem;
      transition: all var(--transition-fast);
      position: relative;

      &:hover {
        background: var(--color-surface-raised);
        color: var(--color-text);
      }
    }

    .notifications-btn { position: relative; }

    .notif-badge {
      position: absolute;
      top: 3px;
      right: 3px;
      background: var(--color-danger);
      color: #fff;
      font-size: 0.6rem;
      font-weight: 700;
      min-width: 16px;
      height: 16px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 0 4px;
      border: 2px solid var(--color-surface);
    }

    .loading-indicator {
      width: 18px;
      height: 18px;
      border: 2px solid var(--color-border);
      border-top-color: var(--color-primary);
      border-radius: 50%;
      animation: spin 0.7s linear infinite;
    }
  `],
})
export class HeaderComponent {
  readonly store = inject(AppStore);
  readonly #router = inject(Router);

  showSearch = false;

  openGlobalSearch(): void {
    this.showSearch = true;
  }

  closeGlobalSearch(): void { this.showSearch = false; }

  goToNotifications(): void {
    this.#router.navigate(['/notifications']);
  }

  breadcrumbs(): string[] {
    const url = this.#router.url.split('?')[0];
    const segments = url.split('/').filter(Boolean);
    return segments;
  }
}
