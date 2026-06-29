import {
  Component,
  input,
  output,
  signal,
  computed,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { SkeletonComponent } from '../skeleton/skeleton.component';
import { PaginationComponent } from '../pagination/pagination.component';

export interface TableColumn {
  key: string;
  label: string;
  sortable?: boolean;
  width?: string;
  align?: 'left' | 'center' | 'right';
}

export interface SortEvent {
  column: string;
  direction: 'asc' | 'desc';
}

@Component({
  selector: 'app-table',
  standalone: true,
  imports: [CommonModule, SkeletonComponent, PaginationComponent],
  template: `
    <div class="table-wrapper">
      <!-- Loading State -->
      @if (loading()) {
        <app-skeleton variant="table" [rows]="pageSize()"></app-skeleton>
      } @else if (data().length === 0) {
        <!-- Empty State -->
        <div class="empty-state">
          <div class="empty-icon">📭</div>
          <div class="empty-title">{{ emptyTitle() }}</div>
          <p class="empty-message">{{ emptyMessage() }}</p>
        </div>
      } @else {
        <!-- Table -->
        <div class="scroll-x">
          <table class="data-table" role="grid">
            <thead>
              <tr>
                @for (col of columns(); track col.key) {
                  <th
                    [style.width]="col.width"
                    [class.sortable]="col.sortable"
                    [class.sort-asc]="sortColumn() === col.key && sortDirection() === 'asc'"
                    [class.sort-desc]="sortColumn() === col.key && sortDirection() === 'desc'"
                    [style.text-align]="col.align ?? 'left'"
                    (click)="col.sortable ? onSort(col.key) : null"
                    [attr.aria-sort]="getSortLabel(col.key)"
                    [id]="'col-' + col.key"
                  >
                    <span class="th-content">
                      {{ col.label }}
                      @if (col.sortable) {
                        <span class="sort-icon" aria-hidden="true">
                          @if (sortColumn() === col.key) {
                            {{ sortDirection() === 'asc' ? '↑' : '↓' }}
                          } @else {
                            <span class="sort-neutral">⇅</span>
                          }
                        </span>
                      }
                    </span>
                  </th>
                }
              </tr>
            </thead>
            <tbody>
              @for (row of data(); track trackByFn()(row)) {
                <tr class="table-row" (click)="rowClick.emit(row)">
                  @for (col of columns(); track col.key) {
                    <td [style.text-align]="col.align ?? 'left'">
                      <ng-container
                        *ngTemplateOutlet="cellTemplate() ?? defaultCell; context: { $implicit: row, column: col }"
                      ></ng-container>
                      <ng-template #defaultCell>{{ row[col.key] }}</ng-template>
                    </td>
                  }
                </tr>
              }
            </tbody>
          </table>
        </div>

        <!-- Footer -->
        @if (showPagination()) {
          <div class="table-footer">
            <app-pagination
              [currentPage]="currentPage()"
              [pageSize]="pageSize()"
              [total]="total()"
              (pageChange)="pageChange.emit($event)"
            ></app-pagination>
          </div>
        }
      }
    </div>
  `,
  styles: [`
    .table-wrapper { position: relative; }

    .data-table {
      width: 100%;
      border-collapse: collapse;

      thead {
        position: sticky;
        top: 0;
        z-index: 2;
        background: var(--color-surface);
      }

      th {
        padding: 12px 16px;
        font-size: 0.7rem;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        color: var(--color-text-muted);
        border-bottom: 1px solid var(--color-border);
        white-space: nowrap;
        background: var(--color-surface);

        &.sortable {
          cursor: pointer;
          user-select: none;
          &:hover { color: var(--color-text); }
        }

        &.sort-asc, &.sort-desc { color: var(--color-primary); }
      }

      td {
        padding: 14px 16px;
        font-size: 0.875rem;
        color: var(--color-text);
        border-bottom: 1px solid var(--color-border);
        vertical-align: middle;
      }

      tbody tr.table-row {
        transition: background var(--transition-fast);
        &:hover { background: var(--color-surface-raised); cursor: pointer; }
        &:last-child td { border-bottom: none; }
      }
    }

    .th-content {
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }

    .sort-icon { font-size: 0.8rem; }
    .sort-neutral { opacity: 0.4; }

    .table-footer {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      padding: 14px 16px;
      border-top: 1px solid var(--color-border);
    }
  `],
})
export class TableComponent {
  columns     = input.required<TableColumn[]>();
  data        = input.required<any[]>();
  loading     = input<boolean>(false);
  emptyTitle  = input<string>('No results');
  emptyMessage= input<string>('No data matches your current filters.');
  showPagination = input<boolean>(true);
  currentPage = input<number>(1);
  pageSize    = input<number>(10);
  total       = input<number>(0);
  trackByFn   = input<(item: any) => any>((item) => item.id ?? item);
  cellTemplate = input<any>(null);

  sort       = output<SortEvent>();
  pageChange = output<number>();
  rowClick   = output<any>();

  readonly sortColumn    = signal<string>('');
  readonly sortDirection = signal<'asc' | 'desc'>('asc');

  onSort(column: string): void {
    if (this.sortColumn() === column) {
      this.sortDirection.update(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      this.sortColumn.set(column);
      this.sortDirection.set('asc');
    }
    this.sort.emit({ column, direction: this.sortDirection() });
  }

  getSortLabel(col: string): string | null {
    if (this.sortColumn() !== col) return null;
    return this.sortDirection() === 'asc' ? 'ascending' : 'descending';
  }
}
