import { Component, inject, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService, Toast } from '../../../core/services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toast-container" aria-live="polite" aria-label="Notifications">
      @for (toast of toastService.toasts(); track toast.id) {
        <div
          class="toast toast-{{ toast.type }}"
          role="alert"
          (click)="toastService.remove(toast.id)"
        >
          <span class="toast-icon">{{ getIcon(toast.type) }}</span>
          <div class="toast-body">
            @if (toast.title) {
              <div class="toast-title">{{ toast.title }}</div>
            }
            <div class="toast-message">{{ toast.message }}</div>
          </div>
          <button
            class="toast-close"
            (click)="$event.stopPropagation(); toastService.remove(toast.id)"
            aria-label="Dismiss notification"
          >✕</button>
        </div>
      }
    </div>
  `,
  styles: [`
    .toast-container {
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: var(--z-toast);
      display: flex;
      flex-direction: column;
      gap: 10px;
      max-width: 380px;
      width: 100%;
    }

    .toast {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 14px 16px;
      border-radius: var(--radius-lg);
      border: 1px solid var(--color-border);
      background: var(--color-surface);
      box-shadow: var(--shadow-lg);
      cursor: pointer;
      animation: toastSlideIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
      backdrop-filter: blur(12px);

      &:hover { transform: translateX(-2px); }

      &-success {
        border-color: rgba(34, 197, 94, 0.3);
        background: rgba(34, 197, 94, 0.05);
        .toast-icon { color: var(--color-success); }
        .toast-title { color: var(--color-success); }
      }

      &-error {
        border-color: rgba(239, 68, 68, 0.3);
        background: rgba(239, 68, 68, 0.05);
        .toast-icon { color: var(--color-danger); }
        .toast-title { color: var(--color-danger); }
      }

      &-warning {
        border-color: rgba(245, 158, 11, 0.3);
        background: rgba(245, 158, 11, 0.05);
        .toast-icon { color: var(--color-warning); }
        .toast-title { color: var(--color-warning); }
      }

      &-info {
        border-color: rgba(59, 130, 246, 0.3);
        background: rgba(59, 130, 246, 0.05);
        .toast-icon { color: var(--color-info); }
        .toast-title { color: var(--color-info); }
      }
    }

    .toast-icon { font-size: 1.2rem; flex-shrink: 0; margin-top: 1px; }

    .toast-body { flex: 1; min-width: 0; }

    .toast-title {
      font-size: 0.8rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      margin-bottom: 3px;
    }

    .toast-message {
      font-size: 0.875rem;
      color: var(--color-text);
      line-height: 1.4;
    }

    .toast-close {
      background: none;
      border: none;
      color: var(--color-text-faint);
      cursor: pointer;
      font-size: 0.75rem;
      padding: 2px;
      border-radius: 4px;
      flex-shrink: 0;
      line-height: 1;
      transition: color var(--transition-fast);
      &:hover { color: var(--color-text); }
    }
  `],
})
export class ToastComponent {
  readonly toastService = inject(ToastService);

  getIcon(type: string): string {
    const icons: Record<string, string> = {
      success: '✓',
      error: '✕',
      warning: '⚠',
      info: 'ℹ',
    };
    return icons[type] ?? 'ℹ';
  }
}
