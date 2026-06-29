import {
  Component, inject, signal, OnInit, OnDestroy, HostListener, input, output,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged, switchMap, takeUntil } from 'rxjs';
import { ProductService } from '../../core/services/product.service';
import { Product } from '../../core/models/product.model';
import { CurrencyFormatPipe } from '../../shared/pipes/currency-format.pipe';

@Component({
  selector: 'app-global-search',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, CurrencyFormatPipe],
  template: `
    @if (show()) {
      <div class="gs-backdrop" (click)="close()" role="dialog" aria-modal="true" aria-label="Global search">
        <div class="gs-container" (click)="$event.stopPropagation()">
          <div class="gs-input-wrap">
            <svg class="gs-search-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
            <input
              type="text"
              class="gs-input"
              placeholder="Search products…"
              [(ngModel)]="searchQuery"
              (ngModelChange)="onQueryChange($event)"
              autocomplete="off"
              spellcheck="false"
              id="global-search-input"
              aria-label="Global search input"
            />
            @if (searching()) {
              <div class="gs-spinner"></div>
            }
            <kbd class="gs-esc-hint" (click)="close()">Esc</kbd>
          </div>

          @if (searchQuery.length > 0) {
            <div class="gs-results">
              @if (searching() && results().length === 0) {
                <div class="gs-loading">Searching…</div>
              } @else if (results().length === 0 && !searching()) {
                <div class="gs-empty">
                  <div class="gs-empty-icon">🔍</div>
                  <p>No products found for "<strong>{{ searchQuery }}</strong>"</p>
                </div>
              } @else {
                <div class="gs-result-header">
                  {{ results().length }} result{{ results().length !== 1 ? 's' : '' }}
                </div>
                @for (product of results(); track product.id; let i = $index) {
                  <a
                    [routerLink]="['/products', product.id]"
                    class="gs-result-item"
                    [class.focused]="focusedIndex() === i"
                    (click)="close()"
                    [id]="'gs-result-' + i"
                  >
                    <img [src]="product.thumbnail" [alt]="product.title" class="gs-thumb" loading="lazy"/>
                    <div class="gs-item-info">
                      <div class="gs-item-title">{{ product.title }}</div>
                      <div class="gs-item-meta">
                        <span class="gs-category">{{ product.category }}</span>
                        <span class="gs-price">{{ product.price | currencyFormat }}</span>
                        <span>⭐ {{ product.rating }}</span>
                      </div>
                    </div>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="gs-arrow">
                      <path d="M5 12h14M12 5l7 7-7 7"/>
                    </svg>
                  </a>
                }
              }
            </div>
          } @else {
            <div class="gs-hint">
              <div class="gs-hint-row">
                <kbd>↑</kbd><kbd>↓</kbd> Navigate &nbsp; <kbd>↵</kbd> Open &nbsp; <kbd>Esc</kbd> Close
              </div>
              <p class="gs-hint-tip">Type to search across all products</p>
            </div>
          }
        </div>
      </div>
    }
  `,
  styles: [`
    .gs-backdrop {
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,0.7);
      backdrop-filter: blur(8px);
      z-index: var(--z-modal);
      display: flex;
      align-items: flex-start;
      justify-content: center;
      padding-top: 80px;
      animation: backdropIn 0.15s ease;
    }

    .gs-container {
      width: 100%;
      max-width: 620px;
      background: var(--color-surface);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-xl);
      box-shadow: var(--shadow-lg), 0 0 0 1px var(--color-primary-glow);
      overflow: hidden;
      animation: scaleIn 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
      max-height: 70vh;
      display: flex;
      flex-direction: column;
    }

    .gs-input-wrap {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px 20px;
      border-bottom: 1px solid var(--color-border);
      flex-shrink: 0;
    }

    .gs-search-icon { color: var(--color-text-muted); flex-shrink: 0; }

    .gs-input {
      flex: 1;
      background: none;
      border: none;
      outline: none;
      font-size: 1rem;
      color: var(--color-text);
      font-family: inherit;
      &::placeholder { color: var(--color-text-faint); }
    }

    .gs-spinner {
      width: 18px; height: 18px;
      border: 2px solid var(--color-border);
      border-top-color: var(--color-primary);
      border-radius: 50%;
      animation: spin 0.7s linear infinite;
      flex-shrink: 0;
    }

    .gs-esc-hint {
      font-size: 0.65rem;
      background: var(--color-surface-raised);
      border: 1px solid var(--color-border);
      border-radius: 4px;
      padding: 2px 8px;
      color: var(--color-text-faint);
      cursor: pointer;
      flex-shrink: 0;
      font-family: inherit;
    }

    .gs-results { overflow-y: auto; flex: 1; }

    .gs-result-header {
      padding: 8px 20px;
      font-size: 0.72rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--color-text-faint);
      border-bottom: 1px solid var(--color-border);
    }

    .gs-result-item {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 12px 20px;
      text-decoration: none;
      color: inherit;
      transition: background var(--transition-fast);

      &:hover, &.focused {
        background: var(--color-surface-raised);
        .gs-arrow { opacity: 1; }
      }
    }

    .gs-thumb {
      width: 44px; height: 44px;
      object-fit: contain;
      border-radius: var(--radius-sm);
      background: var(--color-surface-raised);
      border: 1px solid var(--color-border);
      padding: 4px;
      flex-shrink: 0;
    }

    .gs-item-info { flex: 1; min-width: 0; }

    .gs-item-title {
      font-size: 0.9rem;
      font-weight: 600;
      color: var(--color-text);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .gs-item-meta {
      display: flex; gap: 10px;
      margin-top: 3px;
      font-size: 0.75rem;
      color: var(--color-text-muted);
    }

    .gs-category { text-transform: capitalize; }
    .gs-price { color: var(--color-success); font-weight: 600; }

    .gs-arrow { color: var(--color-text-faint); opacity: 0; transition: opacity var(--transition-fast); flex-shrink: 0; }

    .gs-loading, .gs-empty {
      display: flex; flex-direction: column;
      align-items: center; justify-content: center;
      padding: 40px; color: var(--color-text-muted);
      gap: 8px; font-size: 0.875rem;
    }

    .gs-empty-icon { font-size: 2.5rem; }

    .gs-hint {
      padding: 24px;
      display: flex; flex-direction: column;
      gap: 10px; align-items: center;
    }

    .gs-hint-row {
      display: flex; align-items: center;
      gap: 8px; font-size: 0.8rem;
      color: var(--color-text-muted);
    }

    .gs-hint-tip { font-size: 0.75rem; color: var(--color-text-faint); }

    kbd {
      font-size: 0.65rem;
      background: var(--color-surface-raised);
      border: 1px solid var(--color-border);
      border-radius: 4px;
      padding: 2px 7px;
      font-family: inherit;
      color: var(--color-text-muted);
    }
  `],
})
export class GlobalSearchComponent implements OnDestroy {
  readonly show   = input.required<boolean>();
  readonly closed = output<void>();

  readonly #productSvc = inject(ProductService);
  readonly #destroy    = new Subject<void>();
  readonly #search$    = new Subject<string>();

  searchQuery   = '';
  readonly results      = signal<Product[]>([]);
  readonly searching    = signal(false);
  readonly focusedIndex = signal(-1);

  constructor() {
    this.#search$.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      switchMap(q => {
        if (!q.trim()) {
          this.results.set([]);
          this.searching.set(false);
          return [];
        }
        this.searching.set(true);
        return this.#productSvc.search(q, 10);
      }),
      takeUntil(this.#destroy),
    ).subscribe({
      next: (res: any) => {
        this.results.set(res?.products ?? []);
        this.searching.set(false);
      },
      error: () => this.searching.set(false),
    });
  }

  ngOnDestroy(): void {
    this.#destroy.next();
    this.#destroy.complete();
  }

  onQueryChange(q: string): void {
    this.focusedIndex.set(-1);
    this.#search$.next(q);
  }

  @HostListener('document:keydown', ['$event'])
  onKeydown(e: KeyboardEvent): void {
    if (!this.show()) return;
    const total = this.results().length;

    if (e.key === 'Escape') { this.close(); return; }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      this.focusedIndex.update(i => Math.min(i + 1, total - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      this.focusedIndex.update(i => Math.max(i - 1, -1));
    } else if (e.key === 'Enter' && this.focusedIndex() >= 0) {
      document.getElementById(`gs-result-${this.focusedIndex()}`)?.click();
    }
  }

  close(): void {
    this.searchQuery = '';
    this.results.set([]);
    this.focusedIndex.set(-1);
    this.closed.emit();
  }
}
