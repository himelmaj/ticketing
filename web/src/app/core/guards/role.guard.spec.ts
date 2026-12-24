import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';
import { roleGuard } from '@core/guards/role.guard';
import { User } from '@core/models/user.model';
import { AuthService } from '@core/services/auth.service';

describe('roleGuard', () => {
  const dummyRoute = {} as ActivatedRouteSnapshot;
  const dummyState = {} as RouterStateSnapshot;

  function setup(role: User['role'] | null): Router {
    const userSignal = signal<User | null>(
      role
        ? {
            id: 1,
            name: 'Test',
            email: 'test@ticketing.com',
            role,
            created_at: '2026-12-24T00:00:00Z',
          }
        : null,
    );

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: { currentUser: userSignal.asReadonly() },
        },
      ],
    });

    return TestBed.inject(Router);
  }

  it('allows access when user has an allowed role', () => {
    setup('admin');

    const result = TestBed.runInInjectionContext(() =>
      roleGuard(['admin'])(dummyRoute, dummyState),
    );

    expect(result).toBe(true);
  });

  it('redirects to tickets when user role is not allowed', () => {
    const router = setup('user');

    const result = TestBed.runInInjectionContext(() =>
      roleGuard(['admin'])(dummyRoute, dummyState),
    );

    expect(result).toBeInstanceOf(UrlTree);
    expect(router.serializeUrl(result as UrlTree)).toBe('/tickets');
  });
});
