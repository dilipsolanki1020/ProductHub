import {
  Component,
  input,
  output,
  computed,
} from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-pagination',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (totalPages() > 1) {
      <div class="pagination" role="navigation" aria-label="Pagination">
        <button
          class="page-btn"
          [disabled]="currentPage() === 1"
          (click)="onPage(1)"
          aria-label="First page"
          id="pagination-first"
        >«</button>

        <button
          class="page-btn"
          [disabled]="currentPage() === 1"
          (click)="onPage(currentPage() - 1)"
          aria-label="Previous page"
          id="pagination-prev"
        >‹</button>

        @for (page of visiblePages(); track page) {
          @if (page === -1) {
            <span class="page-ellipsis">…</span>
          } @else {
            <button
              class="page-btn"
              [class.active]="page === currentPage()"
              (click)="onPage(page)"
              [attr.aria-current]="page === currentPage() ? 'page' : null"
              [id]="'pagination-page-' + page"
            >{{ page }}</button>
          }
        }

        <button
          class="page-btn"
          [disabled]="currentPage() === totalPages()"
          (click)="onPage(currentPage() + 1)"
          aria-label="Next page"
          id="pagination-next"
        >›</button>

        <button
          class="page-btn"
          [disabled]="currentPage() === totalPages()"
          (click)="onPage(totalPages())"
          aria-label="Last page"
          id="pagination-last"
        >»</button>

        <span class="page-info">
          Page {{ currentPage() }} of {{ totalPages() }}
          <span class="page-total">({{ total() }} items)</span>
        </span>
      </div>
    }
  `,
  styles: [`
    .pagination {
      display: flex;
      align-items: center;
      gap: 4px;
      flex-wrap: wrap;
    }

    .page-btn {
      min-width: 36px;
      height: 36px;
      padding: 0 10px;
      background: var(--color-surface-raised);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-md);
      color: var(--color-text-muted);
      font-size: 0.875rem;
      cursor: pointer;
      transition: all var(--transition-fast);
      display: flex;
      align-items: center;
      justify-content: center;

      &:hover:not(:disabled):not(.active) {
        background: var(--color-surface-hover);
        color: var(--color-text);
        border-color: rgba(255,255,255,0.15);
      }

      &.active {
        background: var(--color-primary);
        border-color: var(--color-primary);
        color: #fff;
        font-weight: 600;
        box-shadow: var(--shadow-primary);
      }

      &:disabled {
        opacity: 0.35;
        cursor: not-allowed;
      }
    }

    .page-ellipsis {
      color: var(--color-text-faint);
      padding: 0 6px;
      line-height: 36px;
    }

    .page-info {
      margin-left: 8px;
      font-size: 0.8rem;
      color: var(--color-text-muted);
      white-space: nowrap;
    }

    .page-total {
      color: var(--color-text-faint);
      margin-left: 4px;
    }
  `],
})
export class PaginationComponent {
  currentPage = input.required<number>();
  pageSize    = input.required<number>();
  total       = input.required<number>();
  pageChange  = output<number>();

  readonly totalPages = computed(() => Math.max(1, Math.ceil(this.total() / this.pageSize())));

  readonly visiblePages = computed(() => {
    const total   = this.totalPages();
    const current = this.currentPage();
    const pages: number[] = [];

    if (total <= 7) {
      for (let i = 1; i <= total; i++) pages.push(i);
      return pages;
    }

    pages.push(1);
    if (current > 3) pages.push(-1); // ellipsis

    const start = Math.max(2, current - 1);
    const end   = Math.min(total - 1, current + 1);

    for (let i = start; i <= end; i++) pages.push(i);

    if (current < total - 2) pages.push(-1); // ellipsis
    pages.push(total);

    return pages;
  });

  onPage(page: number): void {
    if (page < 1 || page > this.totalPages() || page === this.currentPage()) return;
    this.pageChange.emit(page);
  }
}
