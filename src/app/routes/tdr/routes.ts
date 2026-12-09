import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    data: {
      title: 'Contratos',
    },
    children: [
      {
        path: '',
        redirectTo: 'listado',
        pathMatch: 'full',
      },
      {
        path: 'listado',
        loadComponent: () =>
          import('./listado-contratos/listado-contratos.component').then(m => m.ListarContratos),
        data: {
          title: 'Lista de contratos',
        },
      },
      {
        path: 'tdr',
        loadComponent: () => import('./listar').then(m => m.ListarTdr),
        data: {
          title: 'TdR',
        },
      },
      {
        path: 'tdr/crear',
        loadComponent: () => import('./acciones/acciones').then(m => m.AccionesTdr),
        data: {
          title: 'Crear TdR',
        },
      },
      {
        path: 'tdr/editar/:id',
        loadComponent: () => import('./acciones/acciones').then(m => m.AccionesTdr),
        data: {
          title: 'Editar TdR',
        },
      },
      {
        path: 'tdr/detalle/:id',
        loadComponent: () => import('./detalle/detalle').then(m => m.DetalleTdr),
        data: {
          title: 'Detalle de TdR',
        },
      },
    ],
  },
];
