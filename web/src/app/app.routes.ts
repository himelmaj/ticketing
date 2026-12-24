import { Routes } from '@angular/router';
import { authGuard } from '@core/guards/auth.guard';
import { roleGuard } from '@core/guards/role.guard';
import { Shell } from '@layout/shell/shell';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('@features/auth/login/login').then((m) => m.Login),
  },
  {
    path: '',
    component: Shell,
    canActivate: [authGuard],
    children: [
      {
        path: 'tickets',
        loadComponent: () =>
          import('@features/tickets/ticket-list/ticket-list').then((m) => m.TicketList),
      },
      {
        path: 'tickets/:id',
        loadComponent: () =>
          import('@features/tickets/ticket-detail/ticket-detail').then((m) => m.TicketDetail),
      },
      {
        path: 'users',
        canActivate: [roleGuard(['admin'])],
        loadComponent: () =>
          import('@features/users/user-list/user-list').then((m) => m.UserList),
      },
      { path: '', redirectTo: 'tickets', pathMatch: 'full' },
    ],
  },
  { path: '**', redirectTo: 'tickets' },
];