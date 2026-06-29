import { Component, inject, signal, OnInit, AfterViewInit, ElementRef, ViewChildren, QueryList } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProductService } from '../../core/services/product.service';
import { Product } from '../../core/models/product.model';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-header">
      <div>
        <h1 class="page-title">Analytics</h1>
        <p class="page-subtitle">Insights derived from your product catalog</p>
      </div>
    </div>

    @if (loading()) {
      <div class="charts-grid">
        @for (i of [1,2,3,4]; track i) {
          <div class="card chart-card">
            <div class="chart-skeleton"></div>
          </div>
        }
      </div>
    } @else {
      <!-- Summary Stats -->
      <div class="analytics-stats">
        <div class="a-stat">
          <div class="a-stat-val">{{ totalProducts }}</div>
          <div class="a-stat-lbl">Total Products</div>
        </div>
        <div class="a-stat">
          <div class="a-stat-val">{{ totalCategories }}</div>
          <div class="a-stat-lbl">Categories</div>
        </div>
        <div class="a-stat">
          <div class="a-stat-val">{{ avgRating }}</div>
          <div class="a-stat-lbl">Avg Rating</div>
        </div>
        <div class="a-stat">
          <div class="a-stat-val">{{ avgPrice }}</div>
          <div class="a-stat-lbl">Avg Price</div>
        </div>
        <div class="a-stat">
          <div class="a-stat-val">{{ lowStockCount }}</div>
          <div class="a-stat-lbl">Low Stock Items</div>
        </div>
      </div>

      <div class="charts-grid">
        <div class="card chart-card">
          <h3 class="chart-title">Products per Category</h3>
          <canvas id="chart-categories" height="280"></canvas>
        </div>
        <div class="card chart-card">
          <h3 class="chart-title">Average Price by Category</h3>
          <canvas id="chart-prices" height="280"></canvas>
        </div>
        <div class="card chart-card">
          <h3 class="chart-title">Highest Rated Products</h3>
          <canvas id="chart-ratings" height="280"></canvas>
        </div>
        <div class="card chart-card">
          <h3 class="chart-title">Stock Distribution</h3>
          <canvas id="chart-stock" height="280"></canvas>
        </div>
      </div>
    }
  `,
  styles: [`
    .analytics-stats {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
      gap: 16px;
      margin-bottom: 24px;
    }

    .a-stat {
      background: var(--color-surface);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-lg);
      padding: 20px;
      text-align: center;
      transition: transform var(--transition-base), box-shadow var(--transition-base);

      &:hover { transform: translateY(-2px); box-shadow: var(--shadow-md); }
    }

    .a-stat-val {
      font-size: 1.75rem;
      font-weight: 800;
      color: var(--color-text);
      letter-spacing: -0.03em;
    }

    .a-stat-lbl {
      font-size: 0.72rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--color-text-muted);
      margin-top: 4px;
    }

    .charts-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;

      @media (max-width: 900px) { grid-template-columns: 1fr; }
    }

    .chart-card { display: flex; flex-direction: column; gap: 16px; }

    .chart-title { font-size: 0.9375rem; font-weight: 700; }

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
  `],
})
export class AnalyticsComponent implements OnInit {
  readonly #productSvc = inject(ProductService);
  readonly loading = signal(true);

  totalProducts  = 0;
  totalCategories= 0;
  avgRating      = '0';
  avgPrice       = '$0';
  lowStockCount  = 0;

  readonly #colors = [
    '#6c63ff', '#a855f7', '#06b6d4', '#22c55e',
    '#f59e0b', '#ef4444', '#ec4899', '#14b8a6',
    '#f97316', '#8b5cf6', '#84cc16', '#3b82f6',
  ];

  ngOnInit(): void {
    this.#productSvc.getAllForDashboard().subscribe({
      next: res => {
        this.buildCharts(res.products);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  buildCharts(products: Product[]): void {
    this.totalProducts   = products.length;
    this.lowStockCount   = products.filter(p => p.stock < 10).length;
    this.avgRating       = (products.reduce((a, p) => a + p.rating, 0) / products.length).toFixed(2);
    this.avgPrice        = `$${(products.reduce((a, p) => a + p.price, 0) / products.length).toFixed(2)}`;

    // Build category maps
    const catCount  = new Map<string, number>();
    const catPrices = new Map<string, number[]>();
    products.forEach(p => {
      catCount.set(p.category, (catCount.get(p.category) ?? 0) + 1);
      catPrices.set(p.category, [...(catPrices.get(p.category) ?? []), p.price]);
    });
    this.totalCategories = catCount.size;

    const sortedCats = [...catCount.entries()].sort((a, b) => b[1] - a[1]);

    setTimeout(() => {
      this.#createCategoryChart(sortedCats);
      this.#createPriceChart(catPrices, sortedCats.map(c => c[0]));
      this.#createRatingsChart(products);
      this.#createStockChart(products);
    }, 50);
  }

  #chartDefaults() {
    return {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { labels: { color: '#94a3b8', font: { family: 'Inter', size: 11 } } },
        tooltip: {
          backgroundColor: '#1a1d27',
          borderColor: 'rgba(255,255,255,0.08)',
          borderWidth: 1,
          titleColor: '#e2e8f0',
          bodyColor: '#94a3b8',
          padding: 12,
        },
      },
      scales: {
        x: { ticks: { color: '#94a3b8', font: { family: 'Inter', size: 10 } }, grid: { color: 'rgba(255,255,255,0.05)' } },
        y: { ticks: { color: '#94a3b8', font: { family: 'Inter', size: 10 } }, grid: { color: 'rgba(255,255,255,0.05)' } },
      },
    };
  }

  #createCategoryChart(cats: [string, number][]): void {
    const top = cats.slice(0, 10);
    new Chart('chart-categories', {
      type: 'doughnut',
      data: {
        labels: top.map(c => c[0]),
        datasets: [{
          data: top.map(c => c[1]),
          backgroundColor: this.#colors,
          borderColor: '#1a1d27',
          borderWidth: 3,
          hoverOffset: 8,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'right', labels: { color: '#94a3b8', font: { family: 'Inter', size: 11 }, padding: 12 } },
          tooltip: { backgroundColor: '#1a1d27', borderColor: 'rgba(255,255,255,0.08)', borderWidth: 1, titleColor: '#e2e8f0', bodyColor: '#94a3b8', padding: 12 },
        },
      } as any,
    });
  }

  #createPriceChart(catPrices: Map<string, number[]>, cats: string[]): void {
    const top = cats.slice(0, 8);
    new Chart('chart-prices', {
      type: 'bar',
      data: {
        labels: top,
        datasets: [{
          label: 'Avg Price ($)',
          data: top.map(c => {
            const prices = catPrices.get(c) ?? [];
            return +(prices.reduce((a, b) => a + b, 0) / prices.length).toFixed(2);
          }),
          backgroundColor: this.#colors.map(c => c + '99'),
          borderColor: this.#colors,
          borderWidth: 2,
          borderRadius: 6,
        }],
      },
      options: { ...this.#chartDefaults(), indexAxis: 'y' } as any,
    });
  }

  #createRatingsChart(products: Product[]): void {
    const top10 = [...products].sort((a, b) => b.rating - a.rating).slice(0, 10);
    new Chart('chart-ratings', {
      type: 'bar',
      data: {
        labels: top10.map(p => p.title.slice(0, 20) + '…'),
        datasets: [{
          label: 'Rating',
          data: top10.map(p => p.rating),
          backgroundColor: '#6c63ff99',
          borderColor: '#6c63ff',
          borderWidth: 2,
          borderRadius: 6,
        }],
      },
      options: {
        ...this.#chartDefaults(),
        indexAxis: 'y',
        scales: {
          x: { min: 0, max: 5, ticks: { color: '#94a3b8' }, grid: { color: 'rgba(255,255,255,0.05)' } },
          y: { ticks: { color: '#94a3b8', font: { size: 10 } }, grid: { color: 'rgba(255,255,255,0.05)' } },
        },
      } as any,
    });
  }

  #createStockChart(products: Product[]): void {
    const buckets = [
      { label: 'Out (0)',    min: 0, max: 0 },
      { label: 'Critical (1–5)', min: 1, max: 5 },
      { label: 'Low (6–20)', min: 6, max: 20 },
      { label: 'Medium (21–100)', min: 21, max: 100 },
      { label: 'High (100+)', min: 101, max: Infinity },
    ];
    new Chart('chart-stock', {
      type: 'pie',
      data: {
        labels: buckets.map(b => b.label),
        datasets: [{
          data: buckets.map(b => products.filter(p => p.stock >= b.min && p.stock <= b.max).length),
          backgroundColor: ['#ef4444', '#f97316', '#f59e0b', '#22c55e', '#6c63ff'],
          borderColor: '#1a1d27',
          borderWidth: 3,
          hoverOffset: 8,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'right', labels: { color: '#94a3b8', font: { family: 'Inter', size: 11 }, padding: 12 } },
          tooltip: { backgroundColor: '#1a1d27', borderColor: 'rgba(255,255,255,0.08)', borderWidth: 1, titleColor: '#e2e8f0', bodyColor: '#94a3b8', padding: 12 },
        },
      } as any,
    });
  }
}
