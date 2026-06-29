import { TestBed } from '@angular/core/testing';
import { Router, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { authGuard, noAuthGuard } from './auth.guard';
import { AuthService } from '../services/auth.service';

describe('Guards', () => {
  let mockAuthService: any;
  let mockRouter: any;

  beforeEach(() => {
    mockAuthService = {
      isAuthenticated: vi.fn(),
    };

    mockRouter = {
      createUrlTree: vi.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: mockAuthService },
        { provide: Router, useValue: mockRouter },
      ],
    });
  });

  describe('authGuard', () => {
    it('should return true if authenticated', () => {
      mockAuthService.isAuthenticated.mockReturnValue(true);

      const result = TestBed.runInInjectionContext(() =>
        authGuard({} as ActivatedRouteSnapshot, { url: '/dashboard' } as RouterStateSnapshot)
      );

      expect(result).toBe(true);
    });

    it('should redirect to login with returnUrl if not authenticated', () => {
      mockAuthService.isAuthenticated.mockReturnValue(false);
      const urlTree = {};
      mockRouter.createUrlTree.mockReturnValue(urlTree);

      const result = TestBed.runInInjectionContext(() =>
        authGuard({} as ActivatedRouteSnapshot, { url: '/dashboard' } as RouterStateSnapshot)
      );

      expect(mockRouter.createUrlTree).toHaveBeenCalledWith(['/login'], {
        queryParams: { returnUrl: '/dashboard' },
      });
      expect(result).toBe(urlTree);
    });
  });

  describe('noAuthGuard', () => {
    it('should return true if not authenticated', () => {
      mockAuthService.isAuthenticated.mockReturnValue(false);

      const result = TestBed.runInInjectionContext(() =>
        noAuthGuard({} as ActivatedRouteSnapshot, { url: '/login' } as RouterStateSnapshot)
      );

      expect(result).toBe(true);
    });

    it('should redirect to dashboard if authenticated', () => {
      mockAuthService.isAuthenticated.mockReturnValue(true);
      const urlTree = {};
      mockRouter.createUrlTree.mockReturnValue(urlTree);

      const result = TestBed.runInInjectionContext(() =>
        noAuthGuard({} as ActivatedRouteSnapshot, { url: '/login' } as RouterStateSnapshot)
      );

      expect(mockRouter.createUrlTree).toHaveBeenCalledWith(['/dashboard']);
      expect(result).toBe(urlTree);
    });
  });
});
