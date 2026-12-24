import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormField, FormRoot, email, form, required } from '@angular/forms/signals';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AuthService } from '@core/services/auth.service';

@Component({
  selector: 'app-login',
  imports: [FormRoot, FormField],
  templateUrl: './login.html',
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly errorMessage = signal<string | null>(null);
  protected readonly loginModel = signal({
    email: '',
    password: '',
  });

  protected readonly loginForm = form(
    this.loginModel,
    (schema) => {
      required(schema.email, { message: 'El correo es obligatorio.' });
      email(schema.email, { message: 'Introduce un correo válido.' });
      required(schema.password, { message: 'La contraseña es obligatoria.' });
    },
    {
      submission: {
        action: async () => {
          this.errorMessage.set(null);

          try {
            await firstValueFrom(this.auth.login(this.loginModel()));
            await this.router.navigate(['/tickets']);
            return undefined;
          } catch (err: unknown) {
            if (err instanceof HttpErrorResponse) {
              this.errorMessage.set(err.error?.message ?? 'No se pudo iniciar sesión.');
            } else {
              this.errorMessage.set('Error de conexión con el servidor.');
            }
            return undefined;
          }
        },
      },
    },
  );
}
