import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormField, FormRoot, email, form, minLength, required } from '@angular/forms/signals';
import { finalize, firstValueFrom } from 'rxjs';
import { PaginationMeta } from '@core/models/ticket.model';
import { User, UserRole } from '@core/models/user.model';
import { AuthService } from '@core/services/auth.service';
import { UserService } from '@core/services/user.service';

@Component({
  selector: 'app-user-list',
  imports: [DatePipe, FormRoot, FormField],
  templateUrl: './user-list.html',
})
export class UserList implements OnInit {
  private readonly userService = inject(UserService);
  protected readonly auth = inject(AuthService);

  protected readonly users = signal<User[]>([]);
  protected readonly meta = signal<PaginationMeta | null>(null);
  protected readonly loading = signal(false);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly showCreate = signal(false);
  protected readonly createError = signal<string | null>(null);
  protected readonly roleFilter = signal('');
  protected readonly page = signal(1);

  protected readonly createModel = signal<{
    name: string;
    email: string;
    password: string;
    role: UserRole;
  }>({
    name: '',
    email: '',
    password: '',
    role: 'user',
  });

  protected readonly createForm = form(
    this.createModel,
    (schema) => {
      required(schema.name, { message: 'El nombre es obligatorio.' });
      required(schema.email, { message: 'El email es obligatorio.' });
      email(schema.email, { message: 'Email no válido.' });
      required(schema.password, { message: 'La contraseña es obligatoria.' });
      minLength(schema.password, 8, { message: 'Mínimo 8 caracteres.' });
    },
    {
      submission: {
        action: async () => {
          this.createError.set(null);

          try {
            await firstValueFrom(this.userService.create(this.createModel()));
            this.createForm().reset({
              name: '',
              email: '',
              password: '',
              role: 'user',
            });
            this.showCreate.set(false);
            this.page.set(1);
            this.loadUsers();
            return undefined;
          } catch (err: unknown) {
            this.createError.set(this.extractError(err, 'No se pudo crear el usuario.'));
            return undefined;
          }
        },
      },
    },
  );

  ngOnInit(): void {
    this.loadUsers();
  }

  protected loadUsers(): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    this.userService
      .list(this.roleFilter() || undefined, this.page())
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (response) => {
          this.users.set(response.data);
          this.meta.set(response.meta);
        },
        error: (err: unknown) => {
          this.errorMessage.set(this.extractError(err, 'No se pudieron cargar los usuarios.'));
        },
      });
  }

  protected onRoleFilterChange(value: string): void {
    this.roleFilter.set(value);
    this.page.set(1);
    this.loadUsers();
  }

  protected changeUserRole(user: User, role: UserRole): void {
    this.errorMessage.set(null);

    this.userService.update(user.id, { role }).subscribe({
      next: (updated) => {
        this.users.update((list) => list.map((item) => (item.id === updated.id ? updated : item)));
      },
      error: (err: unknown) => {
        this.errorMessage.set(this.extractError(err, 'No se pudo actualizar el rol.'));
      },
    });
  }

  protected deleteUser(user: User): void {
    if (!window.confirm(`¿Eliminar a ${user.name} (${user.email})?`)) return;

    this.errorMessage.set(null);

    this.userService.remove(user.id).subscribe({
      next: () => this.loadUsers(),
      error: (err: unknown) => {
        this.errorMessage.set(this.extractError(err, 'No se pudo eliminar el usuario.'));
      },
    });
  }

  protected goToPage(nextPage: number): void {
    this.page.set(nextPage);
    this.loadUsers();
  }

  protected toggleCreate(): void {
    this.createError.set(null);
    this.showCreate.update((v) => !v);
  }

  protected isSelf(user: User): boolean {
    return this.auth.currentUser()?.id === user.id;
  }

  private extractError(err: unknown, fallback: string): string {
    if (err instanceof HttpErrorResponse && err.error?.message) {
      return String(err.error.message);
    }
    return fallback;
  }
}