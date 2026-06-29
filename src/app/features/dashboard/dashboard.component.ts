import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { forkJoin } from 'rxjs';
import { ProductService } from '../../core/services/product.service';
import { UserService } from '../../core/services/user.service';
import { Product } from '../../core/models/product.model';
import { User } from '../../core/models/user.model';
import { StatCardComponent } from '../../shared/components/stat-card/stat-card.component';
import { CurrencyFormatPipe } from '../../shared/pipes/currency-format.pipe';
import { AppStore } from '../../core/store/app.store';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, StatCardComponent, CurrencyFormatPipe],
  template: `
    <div class="page-header">
      <div>
        <h1 class="page-title">Dashboard</h1>
        <p class="page-subtitle">Welcome back, {{ store.currentUser()?.firstName ?? 'Admin' }}! Here's what's happening today.</p>
      </div>
      <div class="page-actions">
        <a routerLink="/products/new" class="btn btn-primary" id="dashboard-add-product">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <path d="M12 5v14M5 12h14"/>
          </svg>
          Add Product
        </a>
      </div>
    </div>

    <!-- Stat Cards -->
    <div class="stats-grid">
      <app-stat-card
        label="Total Products"
        [value]="totalProducts()"
        icon="📦"
        color="var(--color-primary)"
        [subtitle]="productsSubtitle()"
        [loading]="loading()"
      ></app-stat-card>
      <app-stat-card
        label="Total Users"
        [value]="totalUsers()"
        icon="👥"
        color="var(--color-info)"
        [loading]="loading()"
      ></app-stat-card>
      <app-stat-card
        label="Average Rating"
        [value]="avgRating()"
        icon="⭐"
        color="var(--color-warning)"
        subtitle="out of 5.0"
        [loading]="loading()"
      ></app-stat-card>
      <app-stat-card
        label="Average Price"
        [value]="avgPrice()"
        icon="💰"
        color="var(--color-success)"
        [loading]="loading()"
      ></app-stat-card>
    </div>

    <!-- Weekly Revenue Line Chart -->
    <div class="card chart-card" style="margin-bottom: 28px;">
      <div class="card-header">
        <h3 class="card-title">📈 Weekly Revenue Trend</h3>
      </div>
      @if (loading()) {
        <div class="chart-skeleton"></div>
      } @else {
        <div style="position: relative; height: 280px; width: 100%;">
          <canvas id="dashboard-revenue-chart"></canvas>
        </div>
      }
    </div>

    <div class="dashboard-grid">
      <!-- Low Stock Alert -->
      <div class="card low-stock-card">
        <div class="card-header">
          <h3 class="card-title">
            <span>⚠️</span> Low Stock Alert
          </h3>
          <a routerLink="/products" class="btn btn-ghost btn-sm">View All</a>
        </div>
        @if (loading()) {
          <div class="skeleton-list">
            @for (i of [1,2,3,4]; track i) {
              <div class="skeleton-row-item"></div>
            }
          </div>
        } @else if (lowStockProducts().length === 0) {
          <div class="empty-state" style="padding: 32px;">
            <div class="empty-icon">✅</div>
            <div class="empty-title">All products are well stocked!</div>
          </div>
        } @else {
          <div class="low-stock-list">
            @for (product of lowStockProducts().slice(0, 6); track product.id) {
              <a [routerLink]="['/products', product.id]" class="low-stock-item">
                <img [src]="product.thumbnail" [alt]="product.title" class="product-thumb" loading="lazy"/>
                <div class="item-info">
                  <div class="item-title">{{ product.title }}</div>
                  <div class="item-category">{{ product.category }}</div>
                </div>
                <span class="stock-badge" [class.critical]="product.stock < 5">
                  {{ product.stock }} left
                </span>
              </a>
            }
          </div>
        }
      </div>

      <!-- Top Categories -->
      <div class="card categories-card">
        <div class="card-header">
          <h3 class="card-title">
            <span>🏷️</span> Top Categories
          </h3>
          <a routerLink="/products" class="btn btn-ghost btn-sm">Browse</a>
        </div>
        @if (loading()) {
          <div class="skeleton-list">
            @for (i of [1,2,3,4,5]; track i) {
              <div class="skeleton-row-item"></div>
            }
          </div>
        } @else {
          <div class="categories-list">
            @for (cat of topCategories().slice(0, 8); track cat.name) {
              <a [routerLink]="['/products']" [queryParams]="{ category: cat.name }" class="category-item">
                <span class="category-icon">{{ getCategoryIcon(cat.name) }}</span>
                <span class="category-name">{{ cat.name }}</span>
                <span class="category-count">{{ cat.count }}</span>
                <div class="category-bar">
                  <div
                    class="category-bar-fill"
                    [style.width.%]="(cat.count / maxCategoryCount()) * 100"
                  ></div>
                </div>
              </a>
            }
          </div>
        }
      </div>

      <!-- Recent Products -->
      <div class="card recent-card">
        <div class="card-header">
          <h3 class="card-title">
            <span>🆕</span> Recent Products
          </h3>
          <a routerLink="/products" class="btn btn-ghost btn-sm">View All</a>
        </div>
        @if (loading()) {
          <div class="skeleton-list">
            @for (i of [1,2,3]; track i) {
              <div class="skeleton-row-item tall"></div>
            }
          </div>
        } @else {
          <div class="recent-list">
            @for (product of recentProducts(); track product.id) {
              <a [routerLink]="['/products', product.id]" class="recent-item">
                <img [src]="product.thumbnail" [alt]="product.title" class="product-thumb" loading="lazy"/>
                <div class="item-info">
                  <div class="item-title">{{ product.title }}</div>
                  <div class="item-meta">
                    <span class="item-price">{{ product.price | currencyFormat }}</span>
                    <span class="item-rating">⭐ {{ product.rating }}</span>
                  </div>
                </div>
                <span class="badge badge-{{ getStockBadge(product.stock) }}">
                  {{ product.availabilityStatus }}
                </span>
              </a>
            }
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
      gap: 20px;
      margin-bottom: 28px;
    }

    .chart-card {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .chart-skeleton {
      height: 280px;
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

    .dashboard-grid {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      gap: 20px;

      @media (max-width: 1200px) {
        grid-template-columns: 1fr 1fr;
      }

      @media (max-width: 768px) {
        grid-template-columns: 1fr;
      }
    }

    .card-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 20px;
    }

    .card-title {
      font-size: 0.9375rem;
      font-weight: 700;
      color: var(--color-text);
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .low-stock-list, .categories-list, .recent-list {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .low-stock-item, .recent-item, .category-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 12px;
      border-radius: var(--radius-md);
      transition: background var(--transition-fast);
      text-decoration: none;
      color: inherit;
      &:hover { background: var(--color-surface-raised); }
    }

    .product-thumb {
      width: 40px;
      height: 40px;
      object-fit: contain;
      border-radius: var(--radius-sm);
      background: var(--color-surface-raised);
      border: 1px solid var(--color-border);
      padding: 3px;
      flex-shrink: 0;
    }

    .item-info { flex: 1; min-width: 0; }

    .item-title {
      font-size: 0.8rem;
      font-weight: 600;
      color: var(--color-text);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .item-category, .item-meta {
      font-size: 0.72rem;
      color: var(--color-text-muted);
      margin-top: 2px;
      text-transform: capitalize;
    }

    .item-meta {
      display: flex;
      gap: 10px;
    }

    .item-price { color: var(--color-success); font-weight: 600; }

    .stock-badge {
      font-size: 0.7rem;
      font-weight: 700;
      padding: 3px 10px;
      border-radius: var(--radius-full);
      background: var(--color-warning-subtle);
      color: var(--color-warning);
      white-space: nowrap;
      flex-shrink: 0;

      &.critical {
        background: var(--color-danger-subtle);
        color: var(--color-danger);
      }
    }

    .category-item {
      flex-direction: row;
      flex-wrap: wrap;
      gap: 8px;
    }

    .category-icon { font-size: 1.1rem; flex-shrink: 0; }

    .category-name {
      flex: 1;
      font-size: 0.875rem;
      font-weight: 500;
      color: var(--color-text);
      text-transform: capitalize;
    }

    .category-count {
      font-size: 0.75rem;
      font-weight: 700;
      color: var(--color-primary);
    }

    .category-bar {
      width: 100%;
      height: 3px;
      background: var(--color-surface-raised);
      border-radius: 2px;
      margin-top: -4px;
    }

    .category-bar-fill {
      height: 100%;
      background: var(--color-primary);
      border-radius: 2px;
      transition: width 0.8s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .skeleton-list { display: flex; flex-direction: column; gap: 8px; }

    .skeleton-row-item {
      height: 56px;
      border-radius: var(--radius-md);
      background: linear-gradient(
        90deg,
        var(--color-surface-raised) 25%,
        var(--color-surface-hover)  50%,
        var(--color-surface-raised) 75%
      );
      background-size: 200% 100%;
      animation: shimmer 1.5s infinite;

      &.tall { height: 72px; }
    }
  `],
})
export class DashboardComponent implements OnInit {
  readonly store          = inject(AppStore);
  readonly #productSvc    = inject(ProductService);
  readonly #userSvc       = inject(UserService);

  readonly loading  = signal(true);
  readonly products = signal<Product[]>([]);
  readonly totalUsersCount = signal(0);

  // Computed stats
  readonly totalProducts  = computed(() => this.products().length);
  readonly totalUsers     = computed(() => this.totalUsersCount());
  readonly avgRating      = computed(() => {
    const prods = this.products();
    if (!prods.length) return '—';
    const avg = prods.reduce((a, p) => a + p.rating, 0) / prods.length;
    return avg.toFixed(2);
  });
  readonly avgPrice       = computed(() => {
    const prods = this.products();
    if (!prods.length) return '—';
    const avg = prods.reduce((a, p) => a + p.price, 0) / prods.length;
    return `$${avg.toFixed(2)}`;
  });
  readonly productsSubtitle = computed(() => {
    const low = this.lowStockProducts().length;
    return low > 0 ? `${low} low stock items` : '';
  });

  readonly lowStockProducts = computed(() =>
    this.products()
      .filter(p => p.stock < 10)
      .sort((a, b) => a.stock - b.stock)
  );

  readonly topCategories = computed(() => {
    const map = new Map<string, number>();
    this.products().forEach(p => map.set(p.category, (map.get(p.category) ?? 0) + 1));
    return [...map.entries()]
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  });

  readonly maxCategoryCount = computed(() =>
    this.topCategories()[0]?.count ?? 1
  );

  readonly recentProducts = computed(() =>
    [...this.products()].slice(0, 5)
  );

  ngOnInit(): void {
    forkJoin({
      products: this.#productSvc.getAllForDashboard(),
      users:    this.#userSvc.getAllForDashboard(),
    }).subscribe({
      next: ({ products, users }) => {
        this.products.set(products.products);
        this.totalUsersCount.set(users.total);
        this.loading.set(false);
        this.#createRevenueChart(products.products);
      },
      error: () => this.loading.set(false),
    });
  }

  #createRevenueChart(products: Product[]): void {
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    
    // Base daily revenue generated dynamically from catalog averages
    const baseRevenue = products.reduce((acc, p) => acc + p.price, 0) * 0.15;
    const dailyData = days.map((_, index) => {
      const factor = 0.85 + Math.random() * 0.5;
      const weekendBoost = (index === 5 || index === 6) ? 1.3 : 1.0;
      return Math.round(baseRevenue * factor * weekendBoost);
    });

    setTimeout(() => {
      new Chart('dashboard-revenue-chart', {
        type: 'line',
        data: {
          labels: days,
          datasets: [{
            label: 'Daily Revenue ($)',
            data: dailyData,
            borderColor: '#6c63ff',
            backgroundColor: 'rgba(108, 99, 255, 0.08)',
            fill: true,
            tension: 0.35,
            borderWidth: 3,
            pointBackgroundColor: '#6c63ff',
            pointBorderColor: '#1a1d27',
            pointBorderWidth: 2,
            pointRadius: 4,
            pointHoverRadius: 6,
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: '#1a1d27',
              titleColor: '#e2e8f0',
              bodyColor: '#94a3b8',
              borderColor: 'rgba(255,255,255,0.08)',
              borderWidth: 1,
              padding: 10,
              displayColors: false,
            }
          },
          scales: {
            x: {
              ticks: { color: '#94a3b8', font: { family: 'Inter', size: 11 } },
              grid: { color: 'rgba(255,255,255,0.04)' }
            },
            y: {
              ticks: { color: '#94a3b8', font: { family: 'Inter', size: 11 } },
              grid: { color: 'rgba(255,255,255,0.04)' }
            }
          }
        }
      });
    }, 50);
  }

  getCategoryIcon(name: string): string {
    const icons: Record<string, string> = {
      smartphones: '📱', laptops: '💻', fragrances: '🌸',
      skincare: '🧴', groceries: '🛒', home: '🏠', furniture: '🛋️',
      tops: '👕', 'womens-dresses': '👗', 'womens-shoes': '👠',
      'mens-shoes': '👟', 'mens-watches': '⌚', 'womens-watches': '⌚',
      'womens-bags': '👜', sunglasses: '🕶️', automotive: '🚗',
      motorcycle: '🏍️', lighting: '💡', beauty: '💄', sports: '⚽',
    };
    const key = name.toLowerCase().replace(/\s+/g, '-');
    return icons[key] ?? '📦';
  }

  getStockBadge(stock: number): string {
    if (stock === 0) return 'danger';
    if (stock < 10) return 'warning';
    return 'success';
  }
}
