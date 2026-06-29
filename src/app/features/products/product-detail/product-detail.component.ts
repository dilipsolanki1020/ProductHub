import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { Product } from '../../../core/models/product.model';
import { ProductService } from '../../../core/services/product.service';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { ModalComponent } from '../../../shared/components/modal/modal.component';
import { CurrencyFormatPipe } from '../../../shared/pipes/currency-format.pipe';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, ConfirmDialogComponent, ModalComponent, CurrencyFormatPipe],
  template: `
    @if (product()) {
      <div class="product-detail">
        <!-- Breadcrumb -->
        <div class="breadcrumb-nav">
          <a routerLink="/products" class="back-link">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="m15 18-6-6 6-6"/>
            </svg>
            Back to Products
          </a>
        </div>

        <div class="detail-grid">
          <!-- Gallery -->
          <div class="gallery-section">
            <div class="main-image" (click)="openLightbox(activeImageSig())">
              <img [src]="activeImageSig()" [alt]="product()!.title" class="main-img"/>
              <div class="img-zoom-hint">🔍 Click to zoom</div>
            </div>
            @if (product()!.images.length > 1) {
              <div class="thumbnails">
                @for (img of product()!.images; track img) {
                  <button
                    class="thumb-btn"
                    [class.active]="activeImageSig() === img"
                    (click)="activeImageSig.set(img)"
                    type="button"
                  >
                    <img [src]="img" [alt]="product()!.title" loading="lazy"/>
                  </button>
                }
              </div>
            }
          </div>

          <!-- Info -->
          <div class="info-section">
            <div class="product-category-badge">{{ product()!.category }}</div>
            <h1 class="product-name">{{ product()!.title }}</h1>
            <p class="product-brand text-muted">by <strong>{{ product()!.brand }}</strong></p>

            <!-- Rating -->
            <div class="rating-wrap">
              <div class="stars">
                @for (star of getStars(product()!.rating); track $index) {
                  <span [class.filled]="star === 'full'" [class.half]="star === 'half'">
                    {{ star === 'empty' ? '☆' : '★' }}
                  </span>
                }
              </div>
              <span class="rating-value">{{ product()!.rating }}</span>
              <span class="reviews-count">({{ product()!.reviews.length }} reviews)</span>
            </div>

            <!-- Price -->
            <div class="price-wrap">
              <span class="price-main">{{ product()!.price | currencyFormat }}</span>
              @if (product()!.discountPercentage > 0) {
                <span class="discount-tag">{{ product()!.discountPercentage | number:'1.0-1' }}% OFF</span>
                <span class="price-original">
                  {{ (product()!.price / (1 - product()!.discountPercentage / 100)) | currencyFormat }}
                </span>
              }
            </div>

            <!-- Stock Status -->
            <div class="stock-status" [class]="getStockClass(product()!.stock)">
              <span class="status-dot"></span>
              {{ product()!.availabilityStatus }} ({{ product()!.stock }} units)
            </div>

            <!-- Description -->
            <p class="product-description">{{ product()!.description }}</p>

            <!-- Specs -->
            <div class="specs-grid">
              <div class="spec-item">
                <span class="spec-label">SKU</span>
                <span class="spec-value">{{ product()!.sku }}</span>
              </div>
              <div class="spec-item">
                <span class="spec-label">Weight</span>
                <span class="spec-value">{{ product()!.weight }}g</span>
              </div>
              <div class="spec-item">
                <span class="spec-label">Min Order</span>
                <span class="spec-value">{{ product()!.minimumOrderQuantity }}</span>
              </div>
              <div class="spec-item">
                <span class="spec-label">Warranty</span>
                <span class="spec-value">{{ product()!.warrantyInformation }}</span>
              </div>
              <div class="spec-item">
                <span class="spec-label">Return</span>
                <span class="spec-value">{{ product()!.returnPolicy }}</span>
              </div>
              <div class="spec-item">
                <span class="spec-label">Shipping</span>
                <span class="spec-value">{{ product()!.shippingInformation }}</span>
              </div>
            </div>

            <!-- Actions -->
            <div class="detail-actions">
              <a [routerLink]="['/products', product()!.id, 'edit']" class="btn btn-primary" id="edit-product-btn">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                </svg>
                Edit Product
              </a>
              <button class="btn btn-danger" (click)="showDeleteDialog.set(true)" id="delete-product-btn">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/>
                </svg>
                Delete
              </button>
            </div>
          </div>
        </div>

        <!-- Tags -->
        @if (product()!.tags.length > 0) {
          <div class="tags-section">
            @for (tag of product()!.tags; track tag) {
              <span class="chip">{{ tag }}</span>
            }
          </div>
        }

        <!-- Reviews -->
        <div class="card reviews-section">
          <h3 class="section-title">Customer Reviews</h3>
          @if (product()!.reviews.length === 0) {
            <p class="text-muted">No reviews yet.</p>
          } @else {
            <div class="reviews-list">
              @for (review of product()!.reviews; track review.reviewerEmail) {
                <div class="review-item">
                  <div class="review-avatar">
                    {{ review.reviewerName[0] }}
                  </div>
                  <div class="review-body">
                    <div class="review-header">
                      <strong class="review-name">{{ review.reviewerName }}</strong>
                      <div class="review-stars">
                        @for (i of [1,2,3,4,5]; track i) {
                          <span [class.filled]="i <= review.rating">{{ i <= review.rating ? '★' : '☆' }}</span>
                        }
                      </div>
                      <span class="review-date">{{ review.date | date:'mediumDate' }}</span>
                    </div>
                    <p class="review-comment">{{ review.comment }}</p>
                  </div>
                </div>
              }
            </div>
          }
        </div>
      </div>

      <!-- Lightbox -->
      <app-modal [open]="lightboxOpen()" title="" size="lg" (close)="lightboxOpen.set(false)">
        <img [src]="lightboxImage()" [alt]="product()!.title" class="lightbox-img"/>
      </app-modal>

      <!-- Delete Dialog -->
      <app-confirm-dialog
        [open]="showDeleteDialog()"
        title="Delete Product"
        [message]="'Delete &quot;' + product()!.title + '&quot;? This cannot be undone.'"
        confirmLabel="Delete"
        [danger]="true"
        (confirmed)="deleteProduct()"
        (cancelled)="showDeleteDialog.set(false)"
      ></app-confirm-dialog>
    }
  `,
  styles: [`
    .breadcrumb-nav { margin-bottom: 20px; }

    .back-link {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 0.875rem;
      color: var(--color-text-muted);
      text-decoration: none;
      transition: color var(--transition-fast);
      &:hover { color: var(--color-primary); }
    }

    .detail-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 32px;
      margin-bottom: 28px;

      @media (max-width: 900px) { grid-template-columns: 1fr; }
    }

    .gallery-section { display: flex; flex-direction: column; gap: 12px; }

    .main-image {
      position: relative;
      background: var(--color-surface);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-lg);
      overflow: hidden;
      cursor: zoom-in;
      height: 380px;
      display: flex;
      align-items: center;
      justify-content: center;

      &:hover .img-zoom-hint { opacity: 1; }
    }

    .main-img {
      max-height: 100%;
      max-width: 100%;
      object-fit: contain;
      padding: 24px;
      transition: transform var(--transition-slow);
      &:hover { transform: scale(1.04); }
    }

    .img-zoom-hint {
      position: absolute;
      bottom: 12px;
      right: 12px;
      background: rgba(0,0,0,0.6);
      color: #fff;
      font-size: 0.7rem;
      padding: 4px 10px;
      border-radius: var(--radius-full);
      opacity: 0;
      transition: opacity var(--transition-fast);
      pointer-events: none;
    }

    .thumbnails {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }

    .thumb-btn {
      width: 64px;
      height: 64px;
      border: 2px solid var(--color-border);
      border-radius: var(--radius-md);
      background: var(--color-surface);
      cursor: pointer;
      padding: 4px;
      overflow: hidden;
      transition: border-color var(--transition-fast);

      img { width: 100%; height: 100%; object-fit: contain; }

      &.active, &:hover { border-color: var(--color-primary); }
    }

    .info-section { display: flex; flex-direction: column; gap: 16px; }

    .product-category-badge {
      display: inline-block;
      font-size: 0.7rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--color-primary);
      background: var(--color-primary-subtle);
      padding: 4px 12px;
      border-radius: var(--radius-full);
    }

    .product-name { font-size: 1.75rem; font-weight: 800; letter-spacing: -0.02em; margin: 0; }

    .product-brand { font-size: 0.875rem; }

    .rating-wrap {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .stars { display: flex; color: var(--color-warning); font-size: 1.1rem; }
    .stars .filled { color: var(--color-warning); }
    .stars .half   { color: var(--color-warning); opacity: 0.7; }
    .stars span:not(.filled):not(.half) { color: var(--color-text-faint); }

    .rating-value { font-size: 0.9rem; font-weight: 700; color: var(--color-text); }
    .reviews-count { font-size: 0.8rem; color: var(--color-text-muted); }

    .price-wrap {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .price-main { font-size: 2rem; font-weight: 800; color: var(--color-text); }

    .discount-tag {
      background: var(--color-danger-subtle);
      color: var(--color-danger);
      font-size: 0.75rem;
      font-weight: 700;
      padding: 4px 10px;
      border-radius: var(--radius-full);
    }

    .price-original {
      font-size: 1rem;
      color: var(--color-text-faint);
      text-decoration: line-through;
    }

    .stock-status {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 0.875rem;
      font-weight: 600;
      padding: 8px 16px;
      border-radius: var(--radius-md);

      &.in-stock { background: var(--color-success-subtle); color: var(--color-success); }
      &.low-stock { background: var(--color-warning-subtle); color: var(--color-warning); }
      &.out-stock { background: var(--color-danger-subtle); color: var(--color-danger); }
    }

    .status-dot { width: 8px; height: 8px; border-radius: 50%; background: currentColor; }

    .product-description { font-size: 0.9rem; color: var(--color-text-muted); line-height: 1.6; }

    .specs-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      background: var(--color-surface-raised);
      border-radius: var(--radius-md);
      padding: 16px;
      border: 1px solid var(--color-border);
    }

    .spec-item { display: flex; flex-direction: column; gap: 2px; }
    .spec-label { font-size: 0.68rem; text-transform: uppercase; letter-spacing: 0.06em; color: var(--color-text-faint); font-weight: 700; }
    .spec-value { font-size: 0.8rem; color: var(--color-text); font-weight: 500; }

    .detail-actions { display: flex; gap: 10px; flex-wrap: wrap; }

    .tags-section { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 24px; }

    .reviews-section { margin-bottom: 24px; }

    .section-title { font-size: 1.1rem; font-weight: 700; margin-bottom: 20px; }

    .reviews-list { display: flex; flex-direction: column; gap: 16px; }

    .review-item {
      display: flex;
      gap: 14px;
      padding-bottom: 16px;
      border-bottom: 1px solid var(--color-border);
      &:last-child { border-bottom: none; }
    }

    .review-avatar {
      width: 40px; height: 40px;
      border-radius: 50%;
      background: var(--color-primary-subtle);
      color: var(--color-primary);
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 1rem;
      flex-shrink: 0;
    }

    .review-body { flex: 1; }

    .review-header { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin-bottom: 6px; }

    .review-name { font-size: 0.875rem; color: var(--color-text); }

    .review-stars { color: var(--color-warning); font-size: 0.85rem; .filled { color: var(--color-warning); } }

    .review-date { font-size: 0.72rem; color: var(--color-text-faint); margin-left: auto; }

    .review-comment { font-size: 0.875rem; color: var(--color-text-muted); line-height: 1.5; }

    .lightbox-img { width: 100%; max-height: 70vh; object-fit: contain; border-radius: var(--radius-md); }
  `],
})
export class ProductDetailComponent implements OnInit {
  readonly #route      = inject(ActivatedRoute);
  readonly #router     = inject(Router);
  readonly #productSvc = inject(ProductService);

  readonly product         = signal<Product | null>(null);
  readonly activeImageSig  = signal<string>('');
  readonly showDeleteDialog= signal(false);
  readonly lightboxOpen    = signal(false);
  readonly lightboxImage   = signal('');

  ngOnInit(): void {
    const resolvedProduct = this.#route.snapshot.data['product'] as Product;
    if (resolvedProduct) {
      this.product.set(resolvedProduct);
      this.activeImageSig.set(resolvedProduct.thumbnail);
    }
  }

  getActiveImage(): string {
    return this.activeImageSig();
  }

  openLightbox(img: string): void {
    this.lightboxImage.set(img);
    this.lightboxOpen.set(true);
  }

  deleteProduct(): void {
    const p = this.product();
    if (!p) return;
    this.#productSvc.delete(p.id).subscribe({
      next: () => this.#router.navigate(['/products']),
      error: () => {},
    });
  }

  getStockClass(stock: number): string {
    if (stock === 0) return 'out-stock';
    if (stock < 10) return 'low-stock';
    return 'in-stock';
  }

  getStars(rating: number): string[] {
    const stars: string[] = [];
    for (let i = 1; i <= 5; i++) {
      if (rating >= i) stars.push('full');
      else if (rating >= i - 0.5) stars.push('half');
      else stars.push('empty');
    }
    return stars;
  }
}
