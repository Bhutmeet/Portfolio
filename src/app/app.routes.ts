import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Meet Bhut - Full-Stack Software Engineer',
    loadComponent: () => import('./sections/home/home.component').then((m) => m.Home),
  },
  { path: '**', redirectTo: '' },
];
