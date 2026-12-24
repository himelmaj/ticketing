import { Component, inject } from '@angular/core';
import { AuthService } from '@core/services/auth.service';

@Component({
  selector: 'app-ticket-list',
  template: `
    <section class="border border-zinc-200 bg-white p-6">
      <h2 class="text-base font-semibold tracking-tight text-zinc-950">Tickets</h2>
      <p class="mt-1 text-sm text-zinc-500">
        {{ auth.currentUser()?.email }} · {{ auth.currentUser()?.role }}
      </p>
    </section>
  `,
})
export class TicketList {
  protected readonly auth = inject(AuthService);
}
