import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AppStore } from '../../core/store/app.store';
import { AppNotification } from '../../core/models/api-response.model';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="page-header">
      <div>
        <h1 class="page-title">Notifications</h1>
        <p class="page-subtitle">{{ store.unreadCount() }} unread notifications</p>
      </div>
      <div class="page-actions">
        @if (store.unreadCount() > 0) {
          <button class="btn btn-secondary" (click)="store.markAllNotificationsRead()" id="mark-all-read-btn">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M20 6 9 17l-5-5"/>
            </svg>
            Mark All Read
          </button>
        }
        @if (store.notifications().length > 0) {
          <button class="btn btn-danger" (click)="store.clearNotifications()" id="clear-all-notifications-btn">
            Clear All
          </button>
        }
      </div>
    </div>

    @if (store.notifications().length === 0) {
      <div class="empty-state">
        <div class="empty-icon">🔔</div>
        <div class="empty-title">All caught up!</div>
        <p class="empty-message">You have no notifications right now.</p>
      </div>
    } @else {
      <div class="notifications-list">
        @for (notif of store.notifications(); track notif.id) {
          <div
            class="notif-card"
            [class.unread]="!notif.read"
            (click)="onNotifClick(notif)"
            [id]="'notif-' + notif.id"
          >
            <div class="notif-icon-wrap notif-{{ notif.type }}">
              <span>{{ getNotifIcon(notif.type) }}</span>
            </div>
            <div class="notif-body">
              <div class="notif-title">{{ notif.title }}</div>
              <p class="notif-message">{{ notif.message }}</p>
              <div class="notif-time">{{ formatTime(notif.timestamp) }}</div>
            </div>
            @if (!notif.read) {
              <div class="unread-dot" aria-label="Unread"></div>
            }
          </div>
        }
      </div>
    }
  `,
  styles: [`
    .notifications-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .notif-card {
      display: flex;
      align-items: flex-start;
      gap: 16px;
      padding: 16px 20px;
      background: var(--color-surface);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-lg);
      cursor: pointer;
      transition: all var(--transition-fast);
      position: relative;
      animation: fadeUp 0.3s ease forwards;

      &:hover {
        background: var(--color-surface-raised);
        border-color: rgba(255,255,255,0.12);
      }

      &.unread {
        border-left: 3px solid var(--color-primary);
        background: var(--color-primary-subtle);
      }
    }

    .notif-icon-wrap {
      width: 44px;
      height: 44px;
      border-radius: var(--radius-md);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.2rem;
      flex-shrink: 0;

      &.notif-product_updated { background: var(--color-primary-subtle); }
      &.notif-user_created    { background: var(--color-info-subtle); }
      &.notif-low_stock       { background: var(--color-warning-subtle); }
      &.notif-order_placed    { background: var(--color-success-subtle); }
      &.notif-system          { background: var(--color-surface-raised); }
    }

    .notif-body { flex: 1; min-width: 0; }

    .notif-title {
      font-size: 0.9rem;
      font-weight: 700;
      color: var(--color-text);
      margin-bottom: 4px;
    }

    .notif-message {
      font-size: 0.825rem;
      color: var(--color-text-muted);
      line-height: 1.5;
      margin-bottom: 6px;
    }

    .notif-time {
      font-size: 0.72rem;
      color: var(--color-text-faint);
    }

    .unread-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--color-primary);
      flex-shrink: 0;
      margin-top: 6px;
      animation: glowPulse 2s ease-in-out infinite;
    }
  `],
})
export class NotificationsComponent {
  readonly store = inject(AppStore);

  getNotifIcon(type: string): string {
    const icons: Record<string, string> = {
      product_updated: '📦',
      user_created: '👤',
      low_stock: '⚠️',
      order_placed: '🛍️',
      system: '⚙️',
    };
    return icons[type] ?? '🔔';
  }

  formatTime(ts: Date): string {
    const now = new Date();
    const diff = now.getTime() - new Date(ts).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    return `${days}d ago`;
  }

  onNotifClick(notif: AppNotification): void {
    this.store.markNotificationRead(notif.id);
    if (notif.link) {
      window.location.href = notif.link;
    }
  }
}
