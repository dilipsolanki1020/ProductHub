import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';
import { AppStore } from '../store/app.store';
import { LoginRequest, AuthUser } from '../models/auth.model';
import { User } from '../models/user.model';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;
  let store: AppStore;
  let mockRouter: any;

  const mockAuthUser = {
    id: 1,
    username: 'testuser',
    email: 'test@example.com',
    firstName: 'Test',
    lastName: 'User',
    gender: 'male',
    image: 'http://example.com/image.jpg',
    role: 'user',
    accessToken: 'mock-access-token',
    refreshToken: 'mock-refresh-token',
  } as any as AuthUser;

  beforeEach(() => {
    localStorage.clear();

    mockRouter = {
      navigate: vi.fn(),
    };

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        AuthService,
        AppStore,
        { provide: Router, useValue: mockRouter },
      ],
    });

    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
    store = TestBed.inject(AppStore);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should login successfully and save session', () => {
    const creds: LoginRequest = { username: 'testuser', password: 'password' };

    service.login(creds).subscribe((user) => {
      expect(user).toEqual(mockAuthUser);
      expect(localStorage.getItem('ph_access_token')).toBe('mock-access-token');
      expect(localStorage.getItem('ph_refresh_token')).toBe('mock-refresh-token');
      expect(store.currentUser()).toEqual({
        id: 1,
        username: 'testuser',
        email: 'test@example.com',
        firstName: 'Test',
        lastName: 'User',
        gender: 'male',
        image: 'http://example.com/image.jpg',
        role: 'user',
      });
    });

    const req = httpMock.expectOne('https://dummyjson.com/auth/login');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(creds);
    req.flush(mockAuthUser);
  });

  it('should refresh token successfully', () => {
    localStorage.setItem('ph_refresh_token', 'old-refresh-token');

    service.refreshToken().subscribe((user) => {
      expect(user).toEqual(mockAuthUser);
      expect(localStorage.getItem('ph_access_token')).toBe('mock-access-token');
      expect(localStorage.getItem('ph_refresh_token')).toBe('mock-refresh-token');
    });

    const req = httpMock.expectOne('https://dummyjson.com/auth/refresh');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      refreshToken: 'old-refresh-token',
      expiresInMins: 30,
    });
    req.flush(mockAuthUser);
  });

  it('should clear session on logout', () => {
    localStorage.setItem('ph_access_token', 'token');
    localStorage.setItem('ph_refresh_token', 'refresh');
    store.currentUser.set({ id: 1 } as User);

    service.logout();

    expect(localStorage.getItem('ph_access_token')).toBeNull();
    expect(localStorage.getItem('ph_refresh_token')).toBeNull();
    expect(store.currentUser()).toBeNull();
  });

  it('should check isAuthenticated correctly', () => {
    expect(service.isAuthenticated()).toBe(false);
    localStorage.setItem('ph_access_token', 'some-token');
    expect(service.isAuthenticated()).toBe(true);
  });
});
