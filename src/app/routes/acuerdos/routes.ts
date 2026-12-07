import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    data: {
      title: 'Acuerdos',
    },
    children: [
      {
        path: 'fuentes',
        loadComponent: () => import('./fuentes/fuentes').then(m => m.Fuentes),
        data: { title: 'Fuentes' },
      },
      {
        path: '',
        redirectTo: 'listar',
        pathMatch: 'full',
      },
      ////////////////////////////////////////////////
      {
        path: 'detalle/:guid',
        loadComponent: () =>
          import('./detalle-acuerdo/detalle-acuerdo').then(m => m.DetalleAcuerdo),
        data: {
          title: 'Detalle acuerdo',
        },
      },
      {
        path: 'crear',
        loadComponent: () =>
          import('./acuerdo-formulario/acuerdo-formulario').then(m => m.AcuerdoFormulario),
        data: {
          title: 'Detalle acuerdo',
        },
      },
      {
        path: 'editar/:guid',
        loadComponent: () =>
          import('./acuerdo-formulario/acuerdo-formulario').then(m => m.AcuerdoFormulario),
        data: {
          title: 'Editar acuerdo',
        },
      },
      ///////////////////////////////////////////////////////////////////////
      {
        path: 'listar',
        loadComponent: () =>
          import('./listado-acuerdos/listado-acuerdos.component').then(m => m.ListarAcuerdos),
        data: {
          title: 'Listado de acuerdos',
        },
      },

      //sacar esto aparte
      {
        path: 'estudios-previos/crear',
        loadComponent: () =>
          import('./estudios-previos/estudios-previos-formulario/estudios-previos-formulario').then(
            m => m.EstudiosPreviosFormulario
          ),
        data: {
          title: 'Creación estudios previos',
        },
      },

      {
        path: 'estudios-previos/detalle/:guid',
        loadComponent: () =>
          import('./estudios-previos/estudios-previos-flujo/estudios-previos-flujo').then(
            m => m.EstudiosPreviosFlujo
          ),
        data: {
          title: 'Detalle estudios previos',
        },
      },

      {
        path: 'estudios-previos',
        loadComponent: () =>
          import('./estudios-previos/estudios-previos-tabla/estudios-previos-tabla').then(
            m => m.EstudiosPreviosTabla
          ),
        data: {
          title: 'Estudios previos',
        },
      },

      {
        path: 'estudios-previos/:guid',
        loadComponent: () =>
          import('./estudios-previos/estudios-previos-especifico/estudios-previos-especifico').then(
            m => m.EstudiosPreviosEspecifico
          ),
        data: {
          title: 'Estudios previos ',
        },
      },
      {
        path: 'estudios-previos/editar/:guid',
        loadComponent: () =>
          import('./estudios-previos/estudios-previos-formulario/estudios-previos-formulario').then(
            m => m.EstudiosPreviosFormulario
          ),
        data: {
          title: 'Editar estudios previos',
        },
      },
      {
        path: 'evaluacion-capacidades',
        loadComponent: () =>
          import('./evaluacion-capacidades/evaluacion-capacidades-tabla/evaluacion-capacidades-tabla').then(
            m => m.ListarEvaluacionesCapacidad
          ),
        data: {
          title: 'Evaluación de capacidades',
        },
      },
      /* sacar esto aparte*/
      {
        path: 'evaluacion-capacidades/crear',
        loadComponent: () =>
          import('./evaluacion-capacidades/evaluacion-capacidades-formulario/evaluacion-capacidades-formulario').then(
            m => m.EvaluacionCapacidadesFormulario
          ),
        data: {
          title: 'Crear evaluación de capacidades',
        },
      },

      {
        path: 'evaluacion-capacidades/detalle/:guid',
        loadComponent: () =>
          import('./evaluacion-capacidades/evaluacion-capacidades-flujo-aprobacion/evaluacion-capacidades-flujo-aprobacion').then(
            m => m.EvaluacionCapacidadesFlujoAprobacion
          ),
        data: {
          title: 'Detalle evaluacion de capacidades',
        },
      },
      {
        path: 'evaluacion-capacidades/editar/:guid',
        loadComponent: () =>
          import('./evaluacion-capacidades/evaluacion-capacidades-formulario/evaluacion-capacidades-formulario').then(
            m => m.EvaluacionCapacidadesFormulario
          ),
        data: {
          title: 'Editar evaluación de capacidades',
        },
      },
    ],
  },
];
