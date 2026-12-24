import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, shareReplay } from 'rxjs';
import {
  CreateTicketPayload,
  PaginatedResponse,
  Ticket,
  TicketComment,
  TicketFilters,
  UpdateTicketPayload,
} from '@core/models/ticket.model';
import { User } from '@core/models/user.model';
import { environment } from '@env/environment';

@Injectable({ providedIn: 'root' })
export class TicketService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/tickets`;
  private agentsCache$?: Observable<User[]>;

  list(filters: TicketFilters = {}): Observable<PaginatedResponse<Ticket>> {
    let params = new HttpParams();

    if (filters.status) params = params.set('status', filters.status);
    if (filters.priority) params = params.set('priority', filters.priority);
    if (filters.assigned_to) params = params.set('assigned_to', filters.assigned_to);
    if (filters.search) params = params.set('search', filters.search);
    if (filters.page && filters.page > 1) params = params.set('page', String(filters.page));

    return this.http.get<PaginatedResponse<Ticket>>(this.baseUrl, { params });
  }

  get(id: number): Observable<Ticket> {
    return this.http.get<{ data: Ticket }>(`${this.baseUrl}/${id}`).pipe(map((r) => r.data));
  }

  create(payload: CreateTicketPayload): Observable<Ticket> {
    return this.http.post<{ data: Ticket }>(this.baseUrl, payload).pipe(map((r) => r.data));
  }

  update(id: number, payload: UpdateTicketPayload): Observable<Ticket> {
    return this.http
      .patch<{ data: Ticket }>(`${this.baseUrl}/${id}`, payload)
      .pipe(map((r) => r.data));
  }

  remove(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  listComments(ticketId: number): Observable<TicketComment[]> {
    return this.http
      .get<{ data: TicketComment[] }>(`${this.baseUrl}/${ticketId}/comments`)
      .pipe(map((r) => r.data));
  }

  createComment(
    ticketId: number,
    payload: { body: string; is_internal?: boolean },
  ): Observable<TicketComment> {
    return this.http
      .post<{ data: TicketComment }>(`${this.baseUrl}/${ticketId}/comments`, payload)
      .pipe(map((r) => r.data));
  }

  listAgents(): Observable<User[]> {
    if (!this.agentsCache$) {
      this.agentsCache$ = this.http
        .get<{ data: User[] }>(`${environment.apiUrl}/agents`)
        .pipe(
          map((r) => r.data),
          shareReplay(1),
        );
    }

    return this.agentsCache$;
  }

  clearAgentsCache(): void {
    this.agentsCache$ = undefined;
  }
}
