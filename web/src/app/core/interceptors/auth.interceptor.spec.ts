import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { authInterceptor } from '@core/interceptors/auth.interceptor';
import { AuthService } from '@core/services/auth.service';
import { environment } from '@env/environment';

describe('authInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let auth: AuthService;
  let router: Router;

  beforeEach(() => {
    localStorage.clear();

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        provideRouter([]),
      ],
    });

    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
    auth = TestBed.inject(AuthService);
    router = TestBed.inject(Router);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('attaches bearer token and accept json header', () => {
    localStorage.setItem('ticketing_token', 'abc-token');

    http.get(`${environment.apiUrl}/tickets`).subscribe();

    const req = httpMock.expectOne(`${environment.apiUrl}/tickets`);
    expect(req.request.headers.get('Accept')).toBe('application/json');
    expect(req.request.headers.get('Authorization')).toBe('Bearer abc-token');
    req.flush({ data: [] });
  });

  it('clears session and redirects to login on 401 response', () => {
    localStorage.setItem('ticketing_token', 'expired-token');
    const navSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    http.get(`${environment.apiUrl}/tickets`).subscribe({
      error: () => {},
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/tickets`);
    req.flush({ message: 'Unauthenticated.' }, { status: 401, statusText: 'Unauthorized' });

    expect(auth.getToken()).toBeNull();
    expect(navSpy).toHaveBeenCalledWith(['/login']);
  });
});
