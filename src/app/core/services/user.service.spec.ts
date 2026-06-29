import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { UserService } from './user.service';
import { AppStore } from '../store/app.store';
import { ToastService } from './toast.service';
import { User, UsersResponse } from '../models/user.model';

describe('UserService', () => {
  let service: UserService;
  let httpMock: HttpTestingController;
  let store: AppStore;
  let mockToast: any;

  const mockUser = {
    id: 1,
    firstName: 'Terry',
    lastName: 'Medhurst',
    maidenName: 'Smith',
    age: 50,
    gender: 'male',
    email: 'atuny0@sohu.com',
    phone: '+63 791 675 8914',
    username: 'atuny0',
    birthDate: '2000-12-25',
    image: 'https://dummyjson.com/assets/user/1.jpg',
    bloodGroup: 'A+',
    height: 189,
    weight: 75.4,
    eyeColor: 'Green',
    hair: { color: 'Black', type: 'Strands' },
    role: 'user',
    university: 'Capitol University',
    address: {
      address: '1745 T Street',
      city: 'Washington',
      state: 'DC',
      stateCode: 'DC',
      postalCode: '20009',
      coordinates: { lat: 38.9137, lng: -77.0411 },
      country: 'United States',
    },
    bank: {
      cardExpire: '12/29',
      cardNumber: '1111222233334444',
      cardType: 'visa',
      currency: 'USD',
      iban: 'US1234567890',
    },
    company: {
      name: 'Example Corp',
      department: 'IT',
      title: 'Developer',
      address: {
        address: '1745 T Street',
        city: 'Washington',
        state: 'DC',
        stateCode: 'DC',
        postalCode: '20009',
        coordinates: { lat: 38.9137, lng: -77.0411 },
        country: 'United States',
      },
    },
    crypto: {
      coin: 'Bitcoin',
      wallet: '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa',
      network: 'BTC',
    },
  } as any as User;

  const mockResponse: UsersResponse = {
    users: [mockUser],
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
        UserService,
        AppStore,
        { provide: ToastService, useValue: mockToast },
      ],
    });

    service = TestBed.inject(UserService);
    httpMock = TestBed.inject(HttpTestingController);
    store = TestBed.inject(AppStore);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should get all users', () => {
    service.getAll(10, 0, 'firstName', 'desc').subscribe((res) => {
      expect(res).toEqual(mockResponse);
    });

    const req = httpMock.expectOne('https://dummyjson.com/users?limit=10&skip=0&sortBy=firstName&order=desc');
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  it('should search users', () => {
    service.search('terry', 5).subscribe((res) => {
      expect(res).toEqual(mockResponse);
    });

    const req = httpMock.expectOne('https://dummyjson.com/users/search?q=terry&limit=5&skip=0');
    expect(req.request.method).toBe('GET');
    req.flush(mockResponse);
  });

  it('should create user', () => {
    const payload = { firstName: 'Terry', lastName: 'Medhurst', role: 'user' };
    service.create(payload as any).subscribe((user) => {
      expect(user.firstName).toBe('Terry');
      expect(mockToast.success).toHaveBeenCalledWith('User "Terry Medhurst" created.');
      expect(store.notifications().length).toBe(6);
    });

    const req = httpMock.expectOne('https://dummyjson.com/users/add');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush(mockUser);
  });

  it('should update user info', () => {
    service.update(1, { age: 51 }).subscribe((user) => {
      expect(mockToast.success).toHaveBeenCalledWith('User profile updated.');
    });

    const req = httpMock.expectOne('https://dummyjson.com/users/1');
    expect(req.request.method).toBe('PUT');
    req.flush(mockUser);
  });

  it('should delete user', () => {
    service.delete(1).subscribe((user) => {
      expect(mockToast.warning).toHaveBeenCalledWith('User "Terry Medhurst" deleted.');
    });

    const req = httpMock.expectOne('https://dummyjson.com/users/1');
    expect(req.request.method).toBe('DELETE');
    req.flush(mockUser);
  });
});
