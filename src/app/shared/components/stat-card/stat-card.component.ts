import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-stat-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="stat-card" [class.loading]="loading()">
      <div class="stat-icon" [style.--icon-color]="color()">
        <span>{{ icon() }}</span>
      </div>
      <div class="stat-body">
        <div class="stat-label">{{ label() }}</div>
        @if (loading()) {
          <div class="stat-skeleton"></div>
        } @else {
          <div class="stat-value">{{ value() }}</div>
        }
        @if (subtitle()) {
          <div class="stat-subtitle" [class]="subtitleClass()">{{ subtitle() }}</div>
        }
      </div>
    </div>
  `,
  styles: [`
    .stat-card {
      display: flex;
      align-items: center;
      gap: 18px;
      padding: 24px;
      background: var(--color-surface);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow-sm);
      transition: transform var(--transition-base), box-shadow var(--transition-base);
      animation: fadeUp 0.4s ease forwards;

      &:hover {
        transform: translateY(-2px);
        box-shadow: var(--shadow-md);
      }
    }

    .stat-icon {
      width: 52px;
      height: 52px;
      border-radius: var(--radius-md);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.5rem;
      flex-shrink: 0;
      background: color-mix(in srgb, var(--icon-color, var(--color-primary)) 15%, transparent);
      border: 1px solid color-mix(in srgb, var(--icon-color, var(--color-primary)) 30%, transparent);
    }

    .stat-body { flex: 1; min-width: 0; }

    .stat-label {
      font-size: 0.72rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--color-text-muted);
      margin-bottom: 6px;
    }

    .stat-value {
      font-size: 1.75rem;
      font-weight: 800;
      color: var(--color-text);
      letter-spacing: -0.03em;
      line-height: 1;
      animation: countUp 0.5s ease;
    }

    .stat-subtitle {
      font-size: 0.75rem;
      color: var(--color-text-muted);
      margin-top: 5px;
    }

    .stat-skeleton {
      height: 32px;
      width: 80px;
      background: linear-gradient(
        90deg,
        var(--color-surface-raised) 25%,
        var(--color-surface-hover)  50%,
        var(--color-surface-raised) 75%
      );
      background-size: 200% 100%;
      animation: shimmer 1.5s infinite;
      border-radius: var(--radius-sm);
    }
  `],
})
export class StatCardComponent {
  label        = input.required<string>();
  value        = input<string | number>('—');
  icon         = input<string>('📊');
  color        = input<string>('var(--color-primary)');
  subtitle     = input<string>('');
  subtitleClass= input<string>('');
  loading      = input<boolean>(false);
}
