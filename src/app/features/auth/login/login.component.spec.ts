import { TestBed, ComponentFixture } from '@angular/core/testing';
import { LoginComponent } from './login.component';
import { ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { of, throwError } from 'rxjs';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let mockAuthService: any;
  let mockRouter: any;
  let mockActivatedRoute: any;

  beforeEach(async () => {
    mockAuthService = {
      login: vi.fn(),
    };

    mockRouter = {
      navigateByUrl: vi.fn(),
    };

    mockActivatedRoute = {
      snapshot: {
        queryParamMap: {
          get: vi.fn().mockReturnValue('/dashboard'),
        },
      },
    };

    await TestBed.configureTestingModule({
      imports: [LoginComponent, ReactiveFormsModule],
      providers: [
        { provide: AuthService, useValue: mockAuthService },
        { provide: Router, useValue: mockRouter },
        { provide: ActivatedRoute, useValue: mockActivatedRoute },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create login component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize form empty', () => {
    expect(component.form.valid).toBe(false);
    expect(component.form.value.username).toBe('');
    expect(component.form.value.password).toBe('');
  });

  it('should be valid when filled correctly', () => {
    component.form.controls.username.setValue('emilys');
    component.form.controls.password.setValue('emilyspass');
    expect(component.form.valid).toBe(true);
  });

  it('should call AuthService login on submit and navigate on success', () => {
    mockAuthService.login.mockReturnValue(of({ accessToken: 'token' }));
    component.form.controls.username.setValue('emilys');
    component.form.controls.password.setValue('emilyspass');

    component.onSubmit();

    expect(mockAuthService.login).toHaveBeenCalledWith({
      username: 'emilys',
      password: 'emilyspass',
    });
    expect(mockRouter.navigateByUrl).toHaveBeenCalledWith('/dashboard');
    expect(component.loading()).toBe(false);
  });

  it('should display error message on login failure', () => {
    const errorResponse = { error: { message: 'Invalid credentials' } };
    mockAuthService.login.mockReturnValue(throwError(() => errorResponse));
    component.form.controls.username.setValue('wrong');
    component.form.controls.password.setValue('wrong');

    component.onSubmit();

    expect(component.errorMessage()).toBe('Invalid credentials');
    expect(component.loading()).toBe(false);
  });

  it('should fill demo credentials', () => {
    component.fillDemo();
    expect(component.form.value.username).toBe('emilys');
    expect(component.form.value.password).toBe('emilyspass');
    expect(component.form.dirty).toBe(true);
  });
});
