import {
  Component, inject, signal, computed, OnInit,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { ProductService } from '../../../core/services/product.service';
import { Product, Category } from '../../../core/models/product.model';
import { SearchBoxComponent } from '../../../shared/components/search-box/search-box.component';
import { PaginationComponent } from '../../../shared/components/pagination/pagination.component';
import { SkeletonComponent } from '../../../shared/components/skeleton/skeleton.component';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { CurrencyFormatPipe } from '../../../shared/pipes/currency-format.pipe';
import { AppStore } from '../../../core/store/app.store';
import { switchMap, combineLatest } from 'rxjs';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [
    CommonModule, RouterModule, SearchBoxComponent, PaginationComponent,
    SkeletonComponent, ConfirmDialogComponent, CurrencyFormatPipe,
  ],
  template: `
    <div class="page-header">
      <div>
        <h1 class="page-title">Products</h1>
        <p class="page-subtitle">Manage your product catalog</p>
      </div>
      <div class="page-actions">
        <a routerLink="/products/new" class="btn btn-primary" id="add-product-btn">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <path d="M12 5v14M5 12h14"/>
          </svg>
          Add Product
        </a>
      </div>
    </div>

    <div class="products-layout">
      <!-- Sidebar: Categories -->
      <aside class="categories-sidebar">
        <div class="sidebar-title">Categories</div>
        <button
          class="cat-item"
          [class.active]="selectedCategory() === ''"
          (click)="selectCategory('')"
          id="cat-all"
        >
          <span>📦</span> All Products
          <span class="cat-count">{{ totalFromApi() }}</span>
        </button>
        @for (cat of categories(); track cat.slug) {
          <button
            class="cat-item"
            [class.active]="selectedCategory() === cat.slug"
            (click)="selectCategory(cat.slug)"
            [id]="'cat-' + cat.slug"
          >
            <span>{{ getCatIcon(cat.slug) }}</span>
            <span>{{ cat.name }}</span>
          </button>
        }
      </aside>

      <!-- Main -->
      <div class="products-main">
        <!-- Toolbar -->
        <div class="toolbar">
          <app-search-box
            placeholder="Search products…"
            [isSearching]="loading()"
            (search)="onSearch($event)"
            inputId="product-search-input"
          ></app-search-box>

          <div class="toolbar-right">
            <!-- Sort -->
            <select class="form-control sort-select" (change)="onSortChange($event)" id="product-sort-select">
              <option value="">Sort by…</option>
              <option value="price-asc">Price: Low → High</option>
              <option value="price-desc">Price: High → Low</option>
              <option value="rating-desc">Highest Rated</option>
              <option value="title-asc">Name: A → Z</option>
              <option value="stock-asc">Stock: Low → High</option>
            </select>

            <!-- Price Filter -->
            <select class="form-control" (change)="onPriceFilter($event)" id="product-price-filter">
              <option value="">Price Range</option>
              <option value="0-50">Under $50</option>
              <option value="50-200">$50 – $200</option>
              <option value="200-1000">$200 – $1000</option>
              <option value="1000-">$1000+</option>
            </select>

            <!-- Rating Filter -->
            <select class="form-control" (change)="onRatingFilter($event)" id="product-rating-filter">
              <option value="">Rating</option>
              <option value="4.5">4.5+</option>
              <option value="4">4.0+</option>
              <option value="3">3.0+</option>
            </select>
          </div>
        </div>

        <!-- Active Filters -->
        @if (hasFilters()) {
          <div class="active-filters">
            @if (selectedCategory()) {
              <span class="filter-chip">
                Category: {{ selectedCategory() }}
                <button (click)="selectCategory('')" aria-label="Remove category filter">✕</button>
              </span>
            }
            @if (searchQuery()) {
              <span class="filter-chip">
                Search: "{{ searchQuery() }}"
                <button (click)="clearSearch()" aria-label="Remove search filter">✕</button>
              </span>
            }
            <button class="btn btn-ghost btn-sm" (click)="clearAllFilters()" id="clear-filters-btn">
              Clear All
            </button>
          </div>
        }

        <!-- Results Info -->
        @if (!loading()) {
          <div class="results-info">
            Showing {{ displayProducts().length }} of {{ totalFromApi() }} products
          </div>
        }

        <!-- Product Grid -->
        @if (loading()) {
          <div class="products-grid">
            @for (i of skeletonArr; track i) {
              <div class="card">
                <app-skeleton variant="card"></app-skeleton>
              </div>
            }
          </div>
        } @else if (displayProducts().length === 0) {
          <div class="empty-state">
            <div class="empty-icon">📭</div>
            <div class="empty-title">No products found</div>
            <p class="empty-message">Try adjusting your search or filter criteria.</p>
          </div>
        } @else {
          <div class="products-grid">
            @for (product of pagedProducts(); track product.id) {
              <div class="product-card">
                <a [routerLink]="['/products', product.id]" class="product-img-wrap">
                  <img [src]="product.thumbnail" [alt]="product.title" loading="lazy" class="product-img"/>
                  @if (product.discountPercentage > 5) {
                    <span class="discount-badge">-{{ product.discountPercentage | number:'1.0-0' }}%</span>
                  }
                </a>
                <div class="product-body">
                  <div class="product-category">{{ product.category }}</div>
                  <a [routerLink]="['/products', product.id]" class="product-title">{{ product.title }}</a>
                  <div class="product-meta">
                    <span class="product-price">{{ product.price | currencyFormat }}</span>
                    <span class="product-rating">⭐ {{ product.rating }}</span>
                  </div>
                  <div class="product-footer">
                    <span class="stock-label" [class]="getStockClass(product.stock)">
                      {{ getStockLabel(product.stock) }}
                    </span>
                    <div class="product-actions">
                      <a [routerLink]="['/products', product.id, 'edit']" class="btn btn-ghost btn-sm btn-icon" title="Edit" [id]="'edit-' + product.id">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                        </svg>
                      </a>
                      <button
                        class="btn btn-danger btn-sm btn-icon"
                        (click)="openDeleteDialog(product)"
                        title="Delete"
                        [id]="'delete-' + product.id"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            }
          </div>

          <!-- Pagination -->
          @if (totalFromApi() > pageSize) {
            <div class="pagination-wrap">
              <app-pagination
                [currentPage]="currentPage()"
                [pageSize]="pageSize"
                [total]="totalFromApi()"
                (pageChange)="onPageChange($event)"
              ></app-pagination>
            </div>
          }
        }
      </div>
    </div>

    <!-- Delete Confirm -->
    <app-confirm-dialog
      [open]="showDeleteDialog()"
      title="Delete Product"
      [message]="'Are you sure you want to delete &quot;' + (productToDelete()?.title ?? '') + '&quot;? This action cannot be undone.'"
      confirmLabel="Delete"
      [danger]="true"
      (confirmed)="confirmDelete()"
      (cancelled)="cancelDelete()"
    ></app-confirm-dialog>
  `,
  styles: [`
    .products-layout {
      display: grid;
      grid-template-columns: 220px 1fr;
      gap: 24px;

      @media (max-width: 1024px) {
        grid-template-columns: 1fr;
        .categories-sidebar { display: flex; flex-wrap: wrap; gap: 8px; }
      }
    }

    .categories-sidebar {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .sidebar-title {
      font-size: 0.7rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--color-text-faint);
      padding: 8px 12px 12px;
    }

    .cat-item {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 9px 12px;
      border-radius: var(--radius-md);
      border: none;
      background: none;
      color: var(--color-text-muted);
      font-size: 0.8rem;
      cursor: pointer;
      text-align: left;
      transition: all var(--transition-fast);
      text-transform: capitalize;

      &:hover { background: var(--color-surface-raised); color: var(--color-text); }
      &.active { background: var(--color-primary-subtle); color: var(--color-primary); font-weight: 600; }
    }

    .cat-count {
      margin-left: auto;
      font-size: 0.7rem;
      font-weight: 700;
      color: var(--color-text-faint);
    }

    .toolbar {
      display: flex;
      gap: 12px;
      margin-bottom: 16px;
      flex-wrap: wrap;
      align-items: center;
    }

    .toolbar-right {
      display: flex;
      gap: 8px;
      margin-left: auto;
      flex-wrap: wrap;
    }

    .sort-select { max-width: 200px; }

    .active-filters {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 12px;
      flex-wrap: wrap;
    }

    .filter-chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: var(--color-primary-subtle);
      color: var(--color-primary);
      border: 1px solid rgba(108,99,255,0.2);
      border-radius: var(--radius-full);
      padding: 4px 12px;
      font-size: 0.75rem;

      button {
        background: none; border: none;
        color: inherit; cursor: pointer;
        font-size: 0.65rem; padding: 0;
        &:hover { opacity: 0.7; }
      }
    }

    .results-info {
      font-size: 0.8rem;
      color: var(--color-text-muted);
      margin-bottom: 16px;
    }

    .products-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
      gap: 16px;
      margin-bottom: 24px;
    }

    .product-card {
      background: var(--color-surface);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-lg);
      overflow: hidden;
      transition: transform var(--transition-base), box-shadow var(--transition-base);
      animation: fadeUp 0.35s ease forwards;

      &:hover {
        transform: translateY(-3px);
        box-shadow: var(--shadow-md);
        border-color: rgba(108,99,255,0.2);
      }
    }

    .product-img-wrap {
      position: relative;
      display: block;
      height: 180px;
      background: var(--color-surface-raised);
      border-bottom: 1px solid var(--color-border);
    }

    .product-img {
      width: 100%; height: 100%;
      object-fit: contain;
      padding: 12px;
      transition: transform var(--transition-slow);

      .product-card:hover & { transform: scale(1.05); }
    }

    .discount-badge {
      position: absolute;
      top: 10px;
      right: 10px;
      background: var(--color-danger);
      color: #fff;
      font-size: 0.68rem;
      font-weight: 800;
      padding: 3px 8px;
      border-radius: var(--radius-full);
    }

    .product-body { padding: 14px; }

    .product-category {
      font-size: 0.68rem;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--color-primary);
      font-weight: 600;
      margin-bottom: 4px;
    }

    .product-title {
      display: block;
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--color-text);
      text-decoration: none;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      margin-bottom: 8px;
      &:hover { color: var(--color-primary); }
    }

    .product-meta {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 10px;
    }

    .product-price { font-size: 1rem; font-weight: 700; color: var(--color-text); }
    .product-rating { font-size: 0.75rem; color: var(--color-text-muted); }

    .product-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .stock-label {
      font-size: 0.68rem;
      font-weight: 600;
      padding: 3px 8px;
      border-radius: var(--radius-full);

      &.in-stock { background: var(--color-success-subtle); color: var(--color-success); }
      &.low-stock { background: var(--color-warning-subtle); color: var(--color-warning); }
      &.out-stock { background: var(--color-danger-subtle); color: var(--color-danger); }
    }

    .product-actions { display: flex; gap: 4px; }

    .pagination-wrap { display: flex; justify-content: center; margin-top: 8px; }
  `],
})
export class ProductListComponent implements OnInit {
  readonly #productSvc    = inject(ProductService);
  readonly store          = inject(AppStore);
  readonly #router        = inject(Router);
  readonly #route         = inject(ActivatedRoute);

  readonly loading         = signal(true);
  readonly products        = signal<Product[]>([]);
  readonly categories      = signal<Category[]>([]);
  readonly selectedCategory= signal('');
  readonly searchQuery     = signal('');
  readonly sortKey         = signal('');
  readonly priceRange      = signal('');
  readonly minRating       = signal(0);
  readonly currentPage     = signal(1);
  readonly totalFromApi    = signal(0);
  readonly showDeleteDialog= signal(false);
  readonly productToDelete = signal<Product | null>(null);

  readonly pageSize = 20;
  readonly skeletonArr = [1,2,3,4,5,6,7,8];

  readonly displayProducts = computed(() => {
    let p = [...this.products()];

    // Frontend price filter
    if (this.priceRange()) {
      const [min, max] = this.priceRange().split('-').map(Number);
      p = p.filter(prod => {
        if (max) return prod.price >= min && prod.price <= max;
        return prod.price >= min;
      });
    }

    // Rating filter
    if (this.minRating() > 0) {
      p = p.filter(prod => prod.rating >= this.minRating());
    }

    // Sort
    if (this.sortKey()) {
      const [key, dir] = this.sortKey().split('-');
      p = p.sort((a, b) => {
        const av = (a as any)[key];
        const bv = (b as any)[key];
        if (typeof av === 'string') return dir === 'asc' ? av.localeCompare(bv) : bv.localeCompare(av);
        return dir === 'asc' ? av - bv : bv - av;
      });
    }

    return p;
  });

  readonly pagedProducts = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize;
    return this.displayProducts().slice(start, start + this.pageSize);
  });

  readonly hasFilters = computed(() =>
    !!this.selectedCategory() || !!this.searchQuery() || !!this.priceRange() || this.minRating() > 0
  );

  ngOnInit(): void {
    this.#productSvc.getCategories().subscribe(cats => this.categories.set(cats));
    this.loadProducts();

    // Read query params (e.g., from dashboard "browse by category" links)
    this.#route.queryParams.subscribe(params => {
      if (params['category']) {
        this.selectedCategory.set(params['category']);
        this.loadProducts();
      }
    });
  }

  loadProducts(): void {
    this.loading.set(true);
    const cat = this.selectedCategory();
    const q   = this.searchQuery();

    const obs = q
      ? this.#productSvc.search(q)
      : cat
      ? this.#productSvc.getByCategory(cat, 100)
      : this.#productSvc.getAll(100);

    obs.subscribe({
      next: res => {
        this.products.set(res.products);
        this.totalFromApi.set(res.total);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  selectCategory(slug: string): void {
    this.selectedCategory.set(slug);
    this.searchQuery.set('');
    this.currentPage.set(1);
    this.loadProducts();
  }

  onSearch(q: string): void {
    this.searchQuery.set(q);
    this.currentPage.set(1);
    this.loadProducts();
  }

  onSortChange(e: Event): void {
    this.sortKey.set((e.target as HTMLSelectElement).value);
  }

  onPriceFilter(e: Event): void {
    this.priceRange.set((e.target as HTMLSelectElement).value);
    this.currentPage.set(1);
  }

  onRatingFilter(e: Event): void {
    this.minRating.set(Number((e.target as HTMLSelectElement).value));
    this.currentPage.set(1);
  }

  onPageChange(page: number): void {
    this.currentPage.set(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  clearSearch(): void { this.onSearch(''); }

  clearAllFilters(): void {
    this.selectedCategory.set('');
    this.searchQuery.set('');
    this.priceRange.set('');
    this.minRating.set(0);
    this.sortKey.set('');
    this.currentPage.set(1);
    this.loadProducts();
  }

  openDeleteDialog(product: Product): void {
    this.productToDelete.set(product);
    this.showDeleteDialog.set(true);
  }

  cancelDelete(): void {
    this.showDeleteDialog.set(false);
    this.productToDelete.set(null);
  }

  confirmDelete(): void {
    const p = this.productToDelete();
    if (!p) return;
    this.#productSvc.delete(p.id).subscribe({
      next: () => {
        this.products.update(ps => ps.filter(prod => prod.id !== p.id));
        this.cancelDelete();
      },
      error: () => this.cancelDelete(),
    });
  }

  getStockClass(stock: number): string {
    if (stock === 0) return 'out-stock';
    if (stock < 10) return 'low-stock';
    return 'in-stock';
  }

  getStockLabel(stock: number): string {
    if (stock === 0) return 'Out of Stock';
    if (stock < 10) return `Low: ${stock}`;
    return 'In Stock';
  }

  getCatIcon(slug: string): string {
    const icons: Record<string, string> = {
      smartphones: '📱', laptops: '💻', fragrances: '🌸',
      skincare: '🧴', groceries: '🛒', furniture: '🛋️',
      tops: '👕', 'womens-dresses': '👗', 'womens-shoes': '👠',
      'mens-shoes': '👟', 'mens-watches': '⌚', 'womens-watches': '⌚',
      'womens-bags': '👜', sunglasses: '🕶️', automotive: '🚗',
      motorcycle: '🏍️', lighting: '💡', beauty: '💄', sports: '⚽',
    };
    return icons[slug] ?? '📦';
  }
}
