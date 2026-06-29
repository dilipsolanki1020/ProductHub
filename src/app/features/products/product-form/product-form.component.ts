import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators, AbstractControl } from '@angular/forms';
import { Observable } from 'rxjs';
import { ProductService } from '../../../core/services/product.service';
import { Product, Category } from '../../../core/models/product.model';
import { CanComponentDeactivate } from '../../../core/guards/can-deactivate.guard';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';

// Custom Validators
function urlValidator(control: AbstractControl) {
  if (!control.value) return null;
  try {
    new URL(control.value);
    return null;
  } catch {
    return { invalidUrl: true };
  }
}

function positiveNumberValidator(control: AbstractControl) {
  const v = Number(control.value);
  if (isNaN(v) || v < 0) return { notPositive: true };
  return null;
}

@Component({
  selector: 'app-product-form',
  standalone: true,
  imports: [CommonModule, RouterModule, ReactiveFormsModule, ConfirmDialogComponent],
  template: `
    <div class="page-header">
      <div>
        <h1 class="page-title">{{ isEditMode() ? 'Edit Product' : 'Add Product' }}</h1>
        <p class="page-subtitle">
          {{ isEditMode() ? 'Update product details' : 'Fill in the details to add a new product' }}
        </p>
      </div>
      <div class="page-actions">
        <a routerLink="/products" class="btn btn-secondary" id="cancel-form-btn">Cancel</a>
      </div>
    </div>

    <form [formGroup]="form" (ngSubmit)="onSubmit()" novalidate>
      <div class="form-grid">
        <!-- Basic Info Card -->
        <div class="card form-card">
          <h3 class="form-section-title">Basic Information</h3>

          <div class="form-group">
            <label class="form-label" for="product-title">Title *</label>
            <input id="product-title" type="text" class="form-control" formControlName="title" placeholder="Product title"/>
            @if (f['title'].invalid && f['title'].touched) {
              <div class="form-error">
                @if (f['title'].errors?.['required']) { <span>⚠ Title is required</span> }
                @if (f['title'].errors?.['minlength']) { <span>⚠ Minimum 3 characters</span> }
              </div>
            }
          </div>

          <div class="form-group">
            <label class="form-label" for="product-description">Description *</label>
            <textarea id="product-description" class="form-control" formControlName="description" rows="4" placeholder="Product description…"></textarea>
            @if (f['description'].invalid && f['description'].touched) {
              <div class="form-error"><span>⚠ Description is required</span></div>
            }
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="product-brand">Brand *</label>
              <input id="product-brand" type="text" class="form-control" formControlName="brand" placeholder="Brand name"/>
              @if (f['brand'].invalid && f['brand'].touched) {
                <div class="form-error"><span>⚠ Brand is required</span></div>
              }
            </div>
            <div class="form-group">
              <label class="form-label" for="product-category">Category *</label>
              <select id="product-category" class="form-control" formControlName="category">
                <option value="" disabled>Select a category</option>
                @for (cat of categories(); track cat.slug) {
                  <option [value]="cat.slug">{{ cat.name }}</option>
                }
              </select>
              @if (f['category'].invalid && f['category'].touched) {
                <div class="form-error"><span>⚠ Category is required</span></div>
              }
            </div>
          </div>
        </div>

        <!-- Pricing & Inventory -->
        <div class="card form-card">
          <h3 class="form-section-title">Pricing & Inventory</h3>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="product-price">Price ($) *</label>
              <input id="product-price" type="number" class="form-control" formControlName="price" placeholder="0.00" step="0.01" min="0"/>
              @if (f['price'].invalid && f['price'].touched) {
                <div class="form-error">
                  @if (f['price'].errors?.['required']) { <span>⚠ Price is required</span> }
                  @if (f['price'].errors?.['notPositive']) { <span>⚠ Price must be a positive number</span> }
                </div>
              }
            </div>

            <div class="form-group">
              <label class="form-label" for="product-stock">Stock *</label>
              <input id="product-stock" type="number" class="form-control" formControlName="stock" placeholder="0" min="0" step="1"/>
              @if (f['stock'].invalid && f['stock'].touched) {
                <div class="form-error"><span>⚠ Stock quantity is required</span></div>
              }
            </div>
          </div>

          <div class="form-group">
            <label class="form-label" for="product-discount">Discount (%) </label>
            <input id="product-discount" type="number" class="form-control" formControlName="discountPercentage" placeholder="0" min="0" max="100" step="0.1"/>
          </div>
        </div>

        <!-- Media -->
        <div class="card form-card">
          <h3 class="form-section-title">Media</h3>

          <div class="form-group">
            <label class="form-label" for="product-thumbnail">Thumbnail URL *</label>
            <input id="product-thumbnail" type="url" class="form-control" formControlName="thumbnail" placeholder="https://example.com/image.jpg"/>
            @if (f['thumbnail'].invalid && f['thumbnail'].touched) {
              <div class="form-error">
                @if (f['thumbnail'].errors?.['required']) { <span>⚠ Thumbnail URL is required</span> }
                @if (f['thumbnail'].errors?.['invalidUrl']) { <span>⚠ Please enter a valid URL</span> }
              </div>
            }
          </div>

          @if (f['thumbnail'].value && f['thumbnail'].valid) {
            <div class="thumbnail-preview">
              <img [src]="f['thumbnail'].value" alt="Thumbnail preview" class="preview-img" (error)="onImgError($event)"/>
              <span class="preview-label">Preview</span>
            </div>
          }
        </div>

        <!-- Tags -->
        <div class="card form-card">
          <h3 class="form-section-title">Tags</h3>
          <div class="form-group">
            <label class="form-label" for="product-tags">Tags (comma-separated)</label>
            <input id="product-tags" type="text" class="form-control" formControlName="tagsInput" placeholder="electronics, sale, new"/>
          </div>
        </div>
      </div>

      <!-- Submit -->
      <div class="form-actions">
        @if (form.dirty && !saving()) {
          <span class="unsaved-hint">⚠ You have unsaved changes</span>
        }
        <a routerLink="/products" class="btn btn-secondary">Discard</a>
        <button
          type="submit"
          class="btn btn-primary"
          [disabled]="saving() || form.invalid"
          id="submit-product-btn"
        >
          @if (saving()) {
            <span class="btn-spinner-inline"></span>
            Saving…
          } @else {
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <path d="M20 6 9 17l-5-5"/>
            </svg>
            {{ isEditMode() ? 'Save Changes' : 'Create Product' }}
          }
        </button>
      </div>
    </form>

    <!-- Unsaved Changes Dialog -->
    <app-confirm-dialog
      [open]="showLeaveDialog()"
      title="Unsaved Changes"
      message="You have unsaved changes. Are you sure you want to leave this page?"
      confirmLabel="Leave"
      cancelLabel="Stay"
      (confirmed)="confirmLeave()"
      (cancelled)="cancelLeave()"
    ></app-confirm-dialog>
  `,
  styles: [`
    .form-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
      margin-bottom: 24px;

      @media (max-width: 900px) { grid-template-columns: 1fr; }
    }

    .form-card { display: flex; flex-direction: column; gap: 16px; }

    .form-section-title {
      font-size: 0.9rem;
      font-weight: 700;
      color: var(--color-text);
      margin-bottom: 4px;
      padding-bottom: 12px;
      border-bottom: 1px solid var(--color-border);
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;

      @media (max-width: 640px) { grid-template-columns: 1fr; }
    }

    .form-actions {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 12px;
      padding: 20px 0;
      border-top: 1px solid var(--color-border);
      flex-wrap: wrap;
    }

    .unsaved-hint {
      font-size: 0.8rem;
      color: var(--color-warning);
      margin-right: auto;
    }

    .thumbnail-preview {
      position: relative;
      width: 120px;
    }

    .preview-img {
      width: 120px;
      height: 120px;
      object-fit: contain;
      border: 1px solid var(--color-border);
      border-radius: var(--radius-md);
      background: var(--color-surface-raised);
      padding: 6px;
    }

    .preview-label {
      position: absolute;
      bottom: -18px;
      left: 0;
      font-size: 0.65rem;
      color: var(--color-text-faint);
      text-transform: uppercase;
      letter-spacing: 0.06em;
    }

    .btn-spinner-inline {
      width: 14px; height: 14px;
      border: 2px solid rgba(255,255,255,0.3);
      border-top-color: #fff;
      border-radius: 50%;
      animation: spin 0.7s linear infinite;
      display: inline-block;
    }
  `],
})
export class ProductFormComponent implements OnInit, CanComponentDeactivate {
  readonly #fb         = inject(FormBuilder);
  readonly #productSvc = inject(ProductService);
  readonly #route      = inject(ActivatedRoute);
  readonly #router     = inject(Router);

  readonly isEditMode      = signal(false);
  readonly saving          = signal(false);
  readonly categories      = signal<Category[]>([]);
  readonly showLeaveDialog = signal(false);

  #leaveResolve: ((v: boolean) => void) | null = null;

  readonly form = this.#fb.nonNullable.group({
    title:              ['', [Validators.required, Validators.minLength(3)]],
    description:        ['', Validators.required],
    price:              [0,  [Validators.required, positiveNumberValidator]],
    category:           ['', Validators.required],
    brand:              ['', Validators.required],
    stock:              [0,  [Validators.required, Validators.min(0)]],
    discountPercentage: [0],
    thumbnail:          ['', [Validators.required, urlValidator]],
    tagsInput:          [''],
  });

  get f() { return this.form.controls; }

  ngOnInit(): void {
    this.#productSvc.getCategories().subscribe(cats => this.categories.set(cats));

    const existingProduct = this.#route.snapshot.data['product'] as Product | undefined;
    if (existingProduct) {
      this.isEditMode.set(true);
      this.form.patchValue({
        title: existingProduct.title,
        description: existingProduct.description,
        price: existingProduct.price,
        category: existingProduct.category,
        brand: existingProduct.brand,
        stock: existingProduct.stock,
        discountPercentage: existingProduct.discountPercentage,
        thumbnail: existingProduct.thumbnail,
        tagsInput: existingProduct.tags?.join(', ') ?? '',
      });
      this.form.markAsPristine();
    }
  }

  canDeactivate(): Observable<boolean> | boolean {
    if (!this.form.dirty) return true;
    return new Observable<boolean>(obs => {
      this.#leaveResolve = (v) => { obs.next(v); obs.complete(); };
      this.showLeaveDialog.set(true);
    });
  }

  confirmLeave(): void {
    this.showLeaveDialog.set(false);
    this.#leaveResolve?.(true);
  }

  cancelLeave(): void {
    this.showLeaveDialog.set(false);
    this.#leaveResolve?.(false);
  }

  onSubmit(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }

    this.saving.set(true);
    const raw = this.form.getRawValue();
    const payload = {
      title: raw.title,
      description: raw.description,
      price: raw.price,
      category: raw.category,
      brand: raw.brand,
      stock: raw.stock,
      discountPercentage: raw.discountPercentage,
      thumbnail: raw.thumbnail,
      tags: raw.tagsInput.split(',').map(t => t.trim()).filter(Boolean),
    };

    const product = this.#route.snapshot.data['product'] as Product | undefined;
    const obs = product
      ? this.#productSvc.update(product.id, payload)
      : this.#productSvc.create(payload);

    obs.subscribe({
      next: (p) => {
        this.form.markAsPristine();
        this.#router.navigate(['/products', p.id]);
      },
      error: () => this.saving.set(false),
      complete: () => this.saving.set(false),
    });
  }

  onImgError(e: Event): void {
    (e.target as HTMLImageElement).src = 'https://dummyjson.com/image/400x300';
  }
}
