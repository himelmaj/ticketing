import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { User } from '@core/models/user.model';
import { AuthService } from '@core/services/auth.service';
import { environment } from '@env/environment';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;
  let router: Router;

  const adminUser: User = {
    id: 1,
    name: 'Admin',
    email: 'admin@ticketing.com',
    role: 'admin',
    created_at: '2026-12-24T00:00:00Z',
  };

  beforeEach(() => {
    localStorage.clear();

    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });

    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('stores token and user on login', () => {
    service.login({ email: 'admin@ticketing.com', password: 'password' }).subscribe((res) => {
      expect(res.token).toBe('token-123');
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/auth/login`);
    expect(req.request.method).toBe('POST');
    req.flush({ token: 'token-123', user: adminUser });

    expect(service.getToken()).toBe('token-123');
    expect(service.currentUser()?.email).toBe('admin@ticketing.com');
    expect(service.isAdmin()).toBe(true);
    expect(service.isStaff()).toBe(true);
  });

  it('loads current user when token exists and clears session on 401', () => {
    localStorage.setItem('ticketing_token', 'bad-token');

    let result: User | null | undefined;
    service.loadCurrentUser().subscribe((user) => {
      result = user;
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/auth/me`);
    expect(req.request.method).toBe('GET');
    req.flush({ message: 'Unauthenticated.' }, { status: 401, statusText: 'Unauthorized' });

    expect(result).toBeNull();
    expect(service.getToken()).toBeNull();
    expect(service.currentUser()).toBeNull();
  });

  it('revokes session and navigates to login on logout', () => {
    localStorage.setItem('ticketing_token', 'token-123');
    const navSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    service.logout();

    const req = httpMock.expectOne(`${environment.apiUrl}/auth/logout`);
    expect(req.request.method).toBe('POST');
    req.flush({ message: 'Sesión cerrada correctamente.' });

    expect(service.getToken()).toBeNull();
    expect(service.currentUser()).toBeNull();
    expect(navSpy).toHaveBeenCalledWith(['/login']);
  });
});
