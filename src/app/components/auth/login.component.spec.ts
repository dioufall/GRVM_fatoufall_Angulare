import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { LoginComponent } from './login.component';

class MockAuthService {
  login(data: any) {
    if (data.email === 'test@test.com' && data.password === '123456') {
      return of({
        access_token: 'fake-token',
        user: { id: 1, name: 'Test', email: 'test@test.com', roles: ['admin'] }
      });
    } else {
      return throwError(() => new Error('Identifiants incorrects'));
    }
  }

  setToken(token: string) {}
}

class MockRouter {
  navigateByUrl(url: string) {}
}

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let authService: AuthService;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [LoginComponent],
      imports: [ReactiveFormsModule],
      providers: [
        { provide: AuthService, useClass: MockAuthService },
        { provide: Router, useClass: MockRouter }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    authService = TestBed.inject(AuthService);
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should login successfully with correct credentials', () => {
    component.loginForm.setValue({ email: 'test@test.com', password: '123456' });
    const navigateSpy = spyOn(router, 'navigateByUrl');

    component.onSubmit();

    expect(navigateSpy).toHaveBeenCalledWith('/admin/dashboard');
  });

  it('should show error on wrong credentials', () => {
    component.loginForm.setValue({ email: 'wrong@test.com', password: 'wrong' });
    spyOn(window, 'alert');

    component.onSubmit();

    expect(window.alert).toHaveBeenCalledWith('Identifiants incorrects');
  });
});
