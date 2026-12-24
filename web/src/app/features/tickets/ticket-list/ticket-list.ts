import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormField, FormRoot, form, required } from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { finalize, firstValueFrom } from 'rxjs';
import {
  PaginationMeta,
  Ticket,
  TicketPriority,
  TicketStatus,
} from '@core/models/ticket.model';
import { AuthService } from '@core/services/auth.service';
import { TicketService } from '@core/services/ticket.service';

@Component({
  selector: 'app-ticket-list',
  imports: [RouterLink, DatePipe, FormRoot, FormField],
  templateUrl: './ticket-list.html',
})
export class TicketList implements OnInit {
  private readonly ticketService = inject(TicketService);
  protected readonly auth = inject(AuthService);

  protected readonly tickets = signal<Ticket[]>([]);
  protected readonly meta = signal<PaginationMeta | null>(null);
  protected readonly loading = signal(false);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly showCreate = signal(false);
  protected readonly createError = signal<string | null>(null);

  protected readonly search = signal('');
  protected readonly status = signal('');
  protected readonly priority = signal('');
  protected readonly assignedTo = signal('');
  protected readonly page = signal(1);

  protected readonly createModel = signal<{
    title: string;
    description: string;
    priority: TicketPriority;
  }>({
    title: '',
    description: '',
    priority: 'medium',
  });

  protected readonly createForm = form(
    this.createModel,
    (schema) => {
      required(schema.title, { message: 'El título es obligatorio.' });
      required(schema.description, { message: 'La descripción es obligatoria.' });
    },
    {
      submission: {
        action: async () => {
          this.createError.set(null);

          try {
            await firstValueFrom(this.ticketService.create(this.createModel()));
            this.createForm().reset({
              title: '',
              description: '',
              priority: 'medium',
            });
            this.showCreate.set(false);
            this.page.set(1);
            this.loadTickets();
            return undefined;
          } catch (err: unknown) {
            if (err instanceof HttpErrorResponse) {
              this.createError.set(err.error?.message ?? 'No se pudo crear el ticket.');
            } else {
              this.createError.set('Error de conexión con el servidor.');
            }
            return undefined;
          }
        },
      },
    },
  );

  protected readonly statusLabels: Record<TicketStatus, string> = {
    open: 'Abierto',
    in_progress: 'En progreso',
    resolved: 'Resuelto',
    closed: 'Cerrado',
  };

  protected readonly priorityLabels: Record<TicketPriority, string> = {
    low: 'Baja',
    medium: 'Media',
    high: 'Alta',
    urgent: 'Urgente',
  };

  ngOnInit(): void {
    this.loadTickets();
  }

  protected loadTickets(): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    this.ticketService
      .list({
        search: this.search().trim() || undefined,
        status: this.status() || undefined,
        priority: this.priority() || undefined,
        assigned_to: this.auth.isStaff() ? this.assignedTo() || undefined : undefined,
        page: this.page(),
      })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (response) => {
          this.tickets.set(response.data);
          this.meta.set(response.meta);
        },
        error: () => {
          this.errorMessage.set('No se pudieron cargar los tickets.');
        },
      });
  }

  protected onSearch(value: string): void {
    this.search.set(value);
    this.page.set(1);
    this.loadTickets();
  }

  protected onStatusChange(value: string): void {
    this.status.set(value);
    this.page.set(1);
    this.loadTickets();
  }

  protected onPriorityChange(value: string): void {
    this.priority.set(value);
    this.page.set(1);
    this.loadTickets();
  }

  protected onAssignedChange(value: string): void {
    this.assignedTo.set(value);
    this.page.set(1);
    this.loadTickets();
  }

  protected goToPage(nextPage: number): void {
    this.page.set(nextPage);
    this.loadTickets();
  }

  protected toggleCreate(): void {
    this.createError.set(null);
    this.showCreate.update((v) => !v);
  }
}