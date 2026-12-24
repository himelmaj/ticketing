import { Routes } from '@angular/router';
import { authGuard } from '@core/guards/auth.guard';
import { roleGuard } from '@core/guards/role.guard';
import { Login } from '@features/auth/login/login';
import { TicketDetail } from '@features/tickets/ticket-detail/ticket-detail';
import { TicketList } from '@features/tickets/ticket-list/ticket-list';
import { UserList } from '@features/users/user-list/user-list';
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
      { path: 'users', component: UserList, canActivate: [roleGuard(['admin'])] },
      { path: '', redirectTo: 'tickets', pathMatch: 'full' },
    ],
  },
  { path: '**', redirectTo: 'tickets' },
];