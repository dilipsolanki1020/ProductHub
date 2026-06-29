import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ProductService } from './product.service';
import { AppStore } from '../store/app.store';
import { ToastService } from './toast.service';
import { Product, ProductsResponse, Category } from '../models/product.model';

describe('ProductService', () => {
  let service: ProductService;
  let httpMock: HttpTestingController;
  let store: AppStore;
  let mockToast: any;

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

  const mockResponse: ProductsResponse = {
    products: [mockProduct],
    total: 1,
    skip: 0,
    limit: 20,
  };

  beforeEach(() => {
    mockToast = {
      success: vi.fn(),
      warning: vi.fn(),
      error: vi.fn(),
      info: vi.fn(),
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ProductService,
        AppStore,
        { provide: ToastService, useValue: mockToast },
      ],
    });

    service = TestBed.inject(ProductService);
    httpMock = TestBed.inject(HttpTestingController);
    store = TestBed.inject(AppStore);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should get all products', () => {
    service.getAll(10, 5).subscribe((res) => {
      expect(res).toEqual(mockResponse);
    });

    const req = httpMock.expectOne('https://dummyjson.com/products?limit=10&skip=5');
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  it('should get product by id', () => {
    service.getById(1).subscribe((product) => {
      expect(product).toEqual(mockProduct);
    });

    const req = httpMock.expectOne('https://dummyjson.com/products/1');
    expect(req.request.method).toBe('GET');
    req.flush(mockProduct);
  });

  it('should search products with custom headers', () => {
    service.search('phone', 5).subscribe((res) => {
      expect(res).toEqual(mockResponse);
    });

    const req = httpMock.expectOne('https://dummyjson.com/products/search?q=phone&limit=5&skip=0');
    expect(req.request.method).toBe('GET');
    expect(req.request.headers.get('X-Skip-Loading')).toBe('1');
    req.flush(mockResponse);
  });

  it('should create a product and trigger toast/notification', () => {
    const formData = {
      title: 'New Phone',
      description: 'A brand new phone',
      price: 999,
      category: 'smartphones',
      brand: 'Google',
      stock: 10,
      discountPercentage: 0,
      thumbnail: 'thumb.jpg',
      tags: ['new'],
    };

    service.create(formData).subscribe((p) => {
      expect(p.title).toBe('New Phone');
      expect(mockToast.success).toHaveBeenCalledWith('\"New Phone\" has been created successfully.');
      expect(store.notifications().length).toBe(6); // 5 mock + 1 new
    });

    const req = httpMock.expectOne('https://dummyjson.com/products/add');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(formData);
    req.flush({ ...mockProduct, title: 'New Phone', id: 101 });
  });

  it('should update a product and trigger toast/notification', () => {
    const updateData = { price: 499 };

    service.update(1, updateData).subscribe((p) => {
      expect(p.price).toBe(499);
      expect(mockToast.success).toHaveBeenCalledWith('\"iPhone 9\" has been updated.');
    });

    const req = httpMock.expectOne('https://dummyjson.com/products/1');
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(updateData);
    req.flush({ ...mockProduct, price: 499 });
  });

  it('should delete a product and show warning toast', () => {
    service.delete(1).subscribe((p) => {
      expect(p.id).toBe(1);
      expect(mockToast.warning).toHaveBeenCalledWith('\"iPhone 9\" has been deleted.');
    });

    const req = httpMock.expectOne('https://dummyjson.com/products/1');
    expect(req.request.method).toBe('DELETE');
    req.flush(mockProduct);
  });
});
