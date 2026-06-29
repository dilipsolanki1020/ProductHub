import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-skeleton',
  standalone: true,
  imports: [CommonModule],
  template: `
    @switch (variant()) {
      @case ('card') {
        <div class="skeleton-card">
          <div class="skeleton-img"></div>
          <div class="skeleton-content">
            <div class="skeleton-line w-70"></div>
            <div class="skeleton-line w-50"></div>
            <div class="skeleton-line w-30"></div>
          </div>
        </div>
      }
      @case ('table') {
        <div class="skeleton-table">
          @for (row of rowsArr(); track $index) {
            <div class="skeleton-row">
              <div class="skeleton-cell w-40 skel-avatar"></div>
              <div class="skeleton-cell w-80"></div>
              <div class="skeleton-cell w-60"></div>
              <div class="skeleton-cell w-50"></div>
              <div class="skeleton-cell w-40"></div>
            </div>
          }
        </div>
      }
      @case ('detail') {
        <div class="skeleton-detail">
          <div class="skeleton-banner"></div>
          <div class="skeleton-detail-content">
            <div class="skeleton-line w-60"></div>
            <div class="skeleton-line w-80"></div>
            <div class="skeleton-line w-40"></div>
            <div class="skeleton-line w-70"></div>
            <div class="skeleton-line w-55"></div>
          </div>
        </div>
      }
      @case ('stat') {
        <div class="skeleton-stat">
          <div class="skeleton-stat-icon"></div>
          <div class="skeleton-stat-body">
            <div class="skeleton-line w-50"></div>
            <div class="skeleton-line w-70"></div>
          </div>
        </div>
      }
      @default {
        <div class="skeleton-line"></div>
      }
    }
  `,
  styles: [`
    @mixin shimmer-bg {
      background: linear-gradient(
        90deg,
        var(--color-surface-raised) 25%,
        var(--color-surface-hover)  50%,
        var(--color-surface-raised) 75%
      );
      background-size: 200% 100%;
      animation: shimmer 1.5s infinite;
      border-radius: var(--radius-md);
    }

    .skeleton-line {
      height: 14px;
      @include shimmer-bg;
      margin-bottom: 10px;
      &.w-30 { width: 30%; }
      &.w-40 { width: 40%; }
      &.w-50 { width: 50%; }
      &.w-55 { width: 55%; }
      &.w-60 { width: 60%; }
      &.w-70 { width: 70%; }
      &.w-80 { width: 80%; }
    }

    .skeleton-card {
      display: flex;
      flex-direction: column;
      gap: 16px;
      padding: 16px;
    }

    .skeleton-img {
      width: 100%;
      height: 180px;
      @include shimmer-bg;
      border-radius: var(--radius-lg);
    }

    .skeleton-content { display: flex; flex-direction: column; gap: 10px; }

    .skeleton-table { display: flex; flex-direction: column; gap: 1px; }

    .skeleton-row {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 14px 20px;
      border-bottom: 1px solid var(--color-border);
    }

    .skeleton-cell {
      height: 14px;
      @include shimmer-bg;
      flex-shrink: 0;
      &.skel-avatar {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        background-size: 200% 100%;
      }
    }

    .skeleton-banner {
      height: 240px;
      @include shimmer-bg;
      border-radius: var(--radius-lg);
      margin-bottom: 20px;
    }

    .skeleton-detail-content { display: flex; flex-direction: column; gap: 12px; }

    .skeleton-stat {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 24px;
    }

    .skeleton-stat-icon {
      width: 48px;
      height: 48px;
      border-radius: var(--radius-md);
      @include shimmer-bg;
      flex-shrink: 0;
    }

    .skeleton-stat-body {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
  `],
})
export class SkeletonComponent {
  variant = input<'card' | 'table' | 'detail' | 'stat' | 'line'>('line');
  rows    = input<number>(5);

  readonly rowsArr = () => Array.from({ length: this.rows() });
}
