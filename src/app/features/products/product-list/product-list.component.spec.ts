import { TestBed, ComponentFixture } from '@angular/core/testing';
import { ProductListComponent } from './product-list.component';
import { ActivatedRoute, Router } from '@angular/router';
import { ProductService } from '../../../core/services/product.service';
import { AppStore } from '../../../core/store/app.store';
import { of } from 'rxjs';
import { Product } from '../../../core/models/product.model';

describe('ProductListComponent', () => {
  let component: ProductListComponent;
  let fixture: ComponentFixture<ProductListComponent>;
  let mockProductService: any;
  let mockRouter: any;
  let mockActivatedRoute: any;

  const mockProduct = {
    id: 1,
    title: 'iPhone 9',
    description: 'An apple mobile which is nothing like apple',
    price: 549,
    discountPercentage: 12.96,
    rating: 4.69,
    stock: 94,
    brand: 'Apple',
    category: 'smartphones',
    thumbnail: 'thumbnail.jpg',
    images: ['image1.jpg'],
    sku: 'IP9',
    weight: 200,
    minimumOrderQuantity: 1,
    warrantyInformation: '1 year',
    returnPolicy: '30 days',
    shippingInformation: 'Ships in 1 week',
    availabilityStatus: 'In Stock',
    reviews: [],
    tags: ['electronics'],
  } as any as Product;

  beforeEach(async () => {
    mockProductService = {
      getCategories: vi.fn().mockReturnValue(of([{ slug: 'smartphones', name: 'Smartphones' }])),
      getAll: vi.fn().mockReturnValue(of({ products: [mockProduct], total: 1 })),
      getByCategory: vi.fn().mockReturnValue(of({ products: [mockProduct], total: 1 })),
      search: vi.fn().mockReturnValue(of({ products: [mockProduct], total: 1 })),
      delete: vi.fn().mockReturnValue(of(mockProduct)),
    };

    mockRouter = {
      navigate: vi.fn(),
    };

    mockActivatedRoute = {
      queryParams: of({}),
    };

    await TestBed.configureTestingModule({
      imports: [ProductListComponent],
      providers: [
        AppStore,
        { provide: ProductService, useValue: mockProductService },
        { provide: Router, useValue: mockRouter },
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create product list component', () => {
    expect(component).toBeTruthy();
  });

  it('should load categories and products on init', () => {
    expect(mockProductService.getCategories).toHaveBeenCalled();
    expect(mockProductService.getAll).toHaveBeenCalled();
    expect(component.products()).toEqual([mockProduct]);
    expect(component.categories()).toEqual([{ slug: 'smartphones', name: 'Smartphones' }]);
  });

  it('should filter by category when selected', () => {
    component.selectCategory('smartphones');
    expect(component.selectedCategory()).toBe('smartphones');
    expect(mockProductService.getByCategory).toHaveBeenCalledWith('smartphones', 100);
  });

  it('should search products with query', () => {
    component.onSearch('phone');
    expect(component.searchQuery()).toBe('phone');
    expect(mockProductService.search).toHaveBeenCalledWith('phone');
  });

  it('should open delete confirm dialog', () => {
    component.openDeleteDialog(mockProduct);
    expect(component.showDeleteDialog()).toBe(true);
    expect(component.productToDelete()).toEqual(mockProduct);
  });

  it('should confirm delete and trigger service call', () => {
    component.openDeleteDialog(mockProduct);
    component.confirmDelete();
    expect(mockProductService.delete).toHaveBeenCalledWith(1);
    expect(component.products()).toEqual([]);
    expect(component.showDeleteDialog()).toBe(false);
  });
});
