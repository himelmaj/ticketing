import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, catchError, finalize, map, of, tap } from 'rxjs';
import { environment } from '@env/environment';
import { LoginPayload, LoginResponse, User } from '@core/models/user.model';
import { TicketService } from '@core/services/ticket.service';

const TOKEN_KEY = 'ticketing_token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly ticketService = inject(TicketService);
  private readonly userSignal = signal<User | null>(null);

  readonly currentUser = this.userSignal.asReadonly();
  readonly isAuthenticated = computed(() => this.userSignal() !== null);
  readonly isAdmin = computed(() => this.userSignal()?.role === 'admin');
  readonly isAgent = computed(() => this.userSignal()?.role === 'agent');
  readonly isStaff = computed(() => this.isAdmin() || this.isAgent());

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  login(payload: LoginPayload): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${environment.apiUrl}/auth/login`, payload).pipe(
      tap((response) => {
        localStorage.setItem(TOKEN_KEY, response.token);
        this.userSignal.set(response.user);
      }),
    );
  }

  loadCurrentUser(): Observable<User | null> {
    if (!this.getToken()) {
      this.userSignal.set(null);
      return of(null);
    }

    return this.http.get<{ data: User }>(`${environment.apiUrl}/auth/me`).pipe(
      map((response) => response.data),
      tap((user) => this.userSignal.set(user)),
      catchError(() => {
        this.clearSession();
        return of(null);
      }),
    );
  }

  logout(): void {
    this.http
      .post(`${environment.apiUrl}/auth/logout`, {})
      .pipe(
        catchError(() => of(null)),
        finalize(() => {
          this.clearSession();
          void this.router.navigate(['/login']);
        }),
      )
      .subscribe();
  }

  clearSession(): void {
    localStorage.removeItem(TOKEN_KEY);
    this.userSignal.set(null);
    this.ticketService.clearAgentsCache();
  }
}
