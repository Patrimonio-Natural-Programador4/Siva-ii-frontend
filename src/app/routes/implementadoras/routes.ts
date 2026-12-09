import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'listar', pathMatch: 'full' },
  {
    path: 'listar',
    loadComponent: () => import('./listar').then(m => m.ListarImplementadoras),
    data: { title: 'Implementadoras' },
  },
  {
    path: 'crear',
    loadComponent: () => import('./acciones').then(m => m.AccionesImplementadoras),
    data: { title: 'Crear implementadora' },
  },
  {
    path: 'editar/:id',
    loadComponent: () => import('./acciones').then(m => m.AccionesImplementadoras),
    data: { title: 'Editar implementadora' },
  },
];
