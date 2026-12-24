import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { AuthService } from '@core/services/auth.service';
import { Login } from '@features/auth/login/login';

describe('Login', () => {
  let loginMock: ReturnType<typeof vi.fn>;
  let router: Router;

  beforeEach(async () => {
    loginMock = vi.fn();

    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: { login: loginMock },
        },
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
  });

  it('shows validation messages when submitted empty', async () => {
    const fixture = TestBed.createComponent(Login);
    await fixture.whenStable();

    const formEl = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    formEl.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('El correo es obligatorio.');
    expect(text).toContain('La contraseña es obligatoria.');
    expect(loginMock).not.toHaveBeenCalled();
  });

  it('navigates to tickets on valid login', async () => {
    loginMock.mockReturnValue(
      of({
        token: 'tok',
        user: {
          id: 1,
          name: 'Admin',
          email: 'admin@ticketing.com',
          role: 'admin',
          created_at: '2026-12-24T00:00:00Z',
        },
      }),
    );
    const navSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    const fixture = TestBed.createComponent(Login);
    await fixture.whenStable();

    const emailInput = fixture.nativeElement.querySelector('#email') as HTMLInputElement;
    const passwordInput = fixture.nativeElement.querySelector('#password') as HTMLInputElement;

    emailInput.value = 'admin@ticketing.com';
    emailInput.dispatchEvent(new Event('input'));
    passwordInput.value = 'password';
    passwordInput.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    const formEl = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    formEl.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    expect(loginMock).toHaveBeenCalledWith({
      email: 'admin@ticketing.com',
      password: 'password',
    });
    expect(navSpy).toHaveBeenCalledWith(['/tickets']);
  });

  it('displays server error message on 422 response', async () => {
    loginMock.mockReturnValue(
      throwError(
        () =>
          new HttpErrorResponse({
            status: 422,
            error: { message: 'Las credenciales proporcionadas no son correctas.' },
          }),
      ),
    );

    const fixture = TestBed.createComponent(Login);
    await fixture.whenStable();

    const emailInput = fixture.nativeElement.querySelector('#email') as HTMLInputElement;
    const passwordInput = fixture.nativeElement.querySelector('#password') as HTMLInputElement;

    emailInput.value = 'admin@ticketing.com';
    emailInput.dispatchEvent(new Event('input'));
    passwordInput.value = 'wrong';
    passwordInput.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    const formEl = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    formEl.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toContain('Las credenciales proporcionadas no son correctas.');
  });
});
