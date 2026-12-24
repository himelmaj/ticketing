import { Routes } from '@angular/router';
import { authGuard } from '@core/guards/auth.guard';
import { Login } from '@features/auth/login/login';
import { TicketDetail } from '@features/tickets/ticket-detail/ticket-detail';
import { TicketList } from '@features/tickets/ticket-list/ticket-list';
import { Shell } from '@layout/shell/shell';

export const routes: Routes = [
  { path: 'login', component: Login },
  {
    path: '',
    component: Shell,
    canActivate: [authGuard],
    children: [
      { path: 'tickets', component: TicketList },
      { path: 'tickets/:id', component: TicketDetail },
      { path: '', redirectTo: 'tickets', pathMatch: 'full' },
    ],
  },
  { path: '**', redirectTo: 'tickets' },
];