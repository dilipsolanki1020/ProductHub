import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-loader',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (show()) {
      @switch (mode()) {
        @case ('overlay') {
          <div class="loader-overlay" role="status" aria-label="Loading">
            <div class="loader-spinner-wrap">
              <div class="loader-ring"></div>
              @if (message()) {
                <p class="loader-msg">{{ message() }}</p>
              }
            </div>
          </div>
        }
        @case ('fullscreen') {
          <div class="loader-fullscreen" role="status" aria-label="Loading">
            <div class="loader-logo">
              <svg viewBox="0 0 40 40" width="48" height="48" fill="none">
                <circle cx="20" cy="20" r="18" stroke="var(--color-primary)" stroke-width="3" stroke-dasharray="100" stroke-dashoffset="30" stroke-linecap="round">
                  <animateTransform attributeName="transform" type="rotate" from="0 20 20" to="360 20 20" dur="1s" repeatCount="indefinite"/>
                </circle>
              </svg>
            </div>
            <p class="loader-fullscreen-msg">{{ message() || 'Loading ProductHub…' }}</p>
          </div>
        }
        @default {
          <div class="loader-inline" role="status" aria-label="Loading">
            <div class="loader-ring loader-ring-sm"></div>
            @if (message()) {
              <span class="loader-inline-msg">{{ message() }}</span>
            }
          </div>
        }
      }
    }
  `,
  styles: [`
    .loader-overlay {
      position: absolute;
      inset: 0;
      background: rgba(15, 17, 23, 0.7);
      backdrop-filter: blur(4px);
      z-index: var(--z-modal);
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: inherit;
    }

    .loader-fullscreen {
      position: fixed;
      inset: 0;
      background: var(--color-bg);
      z-index: 9999;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 16px;
    }

    .loader-fullscreen-msg {
      color: var(--color-text-muted);
      font-size: 0.875rem;
    }

    .loader-inline {
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }

    .loader-inline-msg {
      font-size: 0.875rem;
      color: var(--color-text-muted);
    }

    .loader-ring {
      width: 40px;
      height: 40px;
      border: 3px solid var(--color-border);
      border-top-color: var(--color-primary);
      border-radius: 50%;
      animation: spin 0.8s linear infinite;

      &-sm {
        width: 18px;
        height: 18px;
        border-width: 2px;
      }
    }

    .loader-spinner-wrap {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
    }

    .loader-msg {
      color: var(--color-text-muted);
      font-size: 0.875rem;
    }
  `],
})
export class LoaderComponent {
  mode    = input<'overlay' | 'inline' | 'fullscreen'>('inline');
  show    = input<boolean>(false);
  message = input<string>('');
}
