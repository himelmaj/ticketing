import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, tap } from 'rxjs';
import { PaginatedResponse } from '@core/models/ticket.model';
import { CreateUserPayload, UpdateUserPayload, User } from '@core/models/user.model';
import { TicketService } from '@core/services/ticket.service';
import { environment } from '@env/environment';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly http = inject(HttpClient);
  private readonly ticketService = inject(TicketService);
  private readonly baseUrl = `${environment.apiUrl}/users`;

  list(role?: string, page = 1): Observable<PaginatedResponse<User>> {
    let params = new HttpParams();
    if (role) params = params.set('role', role);
    if (page > 1) params = params.set('page', String(page));

    return this.http.get<PaginatedResponse<User>>(this.baseUrl, { params });
  }

  create(payload: CreateUserPayload): Observable<User> {
    return this.http.post<{ data: User }>(this.baseUrl, payload).pipe(
      map((r) => r.data),
      tap(() => this.ticketService.clearAgentsCache()),
    );
  }

  update(id: number, payload: UpdateUserPayload): Observable<User> {
    return this.http.patch<{ data: User }>(`${this.baseUrl}/${id}`, payload).pipe(
      map((r) => r.data),
      tap(() => this.ticketService.clearAgentsCache()),
    );
  }

  remove(id: number): Observable<void> {
    return this.http
      .delete<void>(`${this.baseUrl}/${id}`)
      .pipe(tap(() => this.ticketService.clearAgentsCache()));
  }
}
