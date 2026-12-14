import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Meet Bhut · Full-Stack Software Engineer',
    loadComponent: () => import('./features/home/home').then((m) => m.Home),
  },
  { path: '**', redirectTo: '' },
];
