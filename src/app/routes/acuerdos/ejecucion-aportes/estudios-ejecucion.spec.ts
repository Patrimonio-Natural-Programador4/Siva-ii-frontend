import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MtxDrawer } from '@ng-matero/extensions/drawer';
import { of } from 'rxjs';
import { EstudiosPreviosService } from 'src/app/services/estudios-previos/estudios-previos.service';
import { ImplementersService } from 'src/app/services/implementers/implementers.service';
import { EvaluacionCapacidadesService } from 'src/app/services/evaluacion-capacidades/evaluacion-capacidades.service';
import { ProgramsService } from 'src/app/services/programs.service';
import { PersonsService } from 'src/app/services/personas.service';
import { CapacityAssessmentStateService } from 'src/app/services/CapacityAssessmentsStates.service';
import { AgreementsService } from 'src/app/services/agreements/agreements';
import { AgreementTypes } from 'src/app/services/agreement-types/agreement-types';
import { ModalitiesService } from 'src/app/services/modalidades.service';
import { EstudiosPreviosFormulario } from '../estudios-previos/estudios-previos-formulario/estudios-previos-formulario';
import { EstudiosPreviosEspecifico } from '../estudios-previos/estudios-previos-especifico/estudios-previos-especifico';
import { PreviousStudiesModel } from 'src/app/models/estudios-previos';
import { EjecucionAporte } from 'src/app/models/ejecucion-aportes';

describe('Ejecución en creación y edición del estudio', () => {
  const ejecucion: EjecucionAporte[] = [
    {
      adquisition_id: 11,
      valores: [
        { implementer_id: 96, value: 40 },
        { implementer_id: 1, value: 60 },
      ],
    },
  ];
  const data = new PreviousStudiesModel({
    guid: 'estudio',
    aportes_fpn: [{ adquisition_id: 11, pid_id: 3, activity_id: 4, complementary_value: 100 }],
    aportes_ei: [{ implementer_id: 1, name: 'Entidad A', acronym: 'EA', complementary_value: 10 }],
    ejecucion_aportes: ejecucion,
  });
  let service: jasmine.SpyObj<EstudiosPreviosService>;
  let snack: jasmine.SpyObj<MatSnackBar>;

  beforeEach(() => {
    service = jasmine.createSpyObj('EstudiosPreviosService', [
      'getPorGuid',
      'saveEstPrevios',
      'updateEstPrevios',
      'getEstadosDesembolso',
    ]);
    service.getPorGuid.and.returnValue(of(data));
    service.getEstadosDesembolso.and.returnValue(of([]));
    service.saveEstPrevios.and.returnValue(of({ solicitud_exitosa: false, mensaje: 'Prueba' }));
    service.updateEstPrevios.and.returnValue(of({ solicitud_exitosa: false, mensaje: 'Prueba' }));
    snack = jasmine.createSpyObj('MatSnackBar', ['open']);
    TestBed.configureTestingModule({
      imports: [EstudiosPreviosFormulario, EstudiosPreviosEspecifico],
      providers: [
        provideRouter([]),
        { provide: ActivatedRoute, useValue: { snapshot: { params: { guid: 'estudio' } } } },
        { provide: MtxDrawer, useValue: {} },
        { provide: EstudiosPreviosService, useValue: service },
        { provide: ImplementersService, useValue: { getImplementers: () => of([]) } },
        { provide: EvaluacionCapacidadesService, useValue: { getEvaCapacidades: () => of([]) } },
        { provide: ProgramsService, useValue: { getPrograms: () => of([]) } },
        { provide: PersonsService, useValue: {} },
        { provide: CapacityAssessmentStateService, useValue: {} },
        { provide: AgreementsService, useValue: {} },
        { provide: AgreementTypes, useValue: {} },
        { provide: ModalitiesService, useValue: {} },
      ],
    })
      .overrideComponent(EstudiosPreviosFormulario, {
        set: { template: '', providers: [{ provide: MatSnackBar, useValue: snack }] },
      })
      .overrideComponent(EstudiosPreviosEspecifico, {
        set: { template: '', providers: [{ provide: MatSnackBar, useValue: snack }] },
      });
  });

  it('recupera y envía la distribución al editar, y bloquea ejecuciones desactualizadas', () => {
    const component = TestBed.createComponent(EstudiosPreviosFormulario).componentInstance;
    component.ngOnInit();
    expect(component.estuPreviosData.ejecucion_aportes).toEqual(ejecucion);
    component.guardarEstudiosPrevios(false);
    expect(service.updateEstPrevios.calls.mostRecent().args[0].ejecucion_aportes).toEqual(
      ejecucion
    );
    component.estuPreviosData.aportes_fpn = [];
    component.guardarEstudiosPrevios(false);
    expect(service.updateEstPrevios).toHaveBeenCalledTimes(1);
    expect(snack.open).toHaveBeenCalled();
  });

  it('incluye la ejecución al crear desde evaluación y rechaza una distribución inválida', () => {
    const component = TestBed.createComponent(EstudiosPreviosEspecifico).componentInstance;
    component.evaluacion = { id: 5, implementer_id: 1, program_id: 2 };
    component.aportesFpn = data.aportes_fpn ?? [];
    component.estuPreviosData = new PreviousStudiesModel(data);
    component.guardarEstudiosPrevios();
    expect(service.saveEstPrevios.calls.mostRecent().args[0].ejecucion_aportes).toEqual(ejecucion);
    component.aportesFpn = [];
    component.guardarEstudiosPrevios();
    expect(service.saveEstPrevios).toHaveBeenCalledTimes(1);
  });

  it('envía objetivos, productos y desembolsos al crear desde evaluación', () => {
    const component = TestBed.createComponent(EstudiosPreviosEspecifico).componentInstance;
    component.evaluacion = { id: 5, implementer_id: 1, program_id: 2 };
    const objetivos = [
      {
        code: '1',
        product: 'Objetivo',
        actividades: [
          {
            code: 'A1',
            product: 'Actividad',
            productos: [{ client_id: 'p1', code: 'P1', product: 'Producto' }],
          },
        ],
      },
    ];
    const desembolsos = [
      {
        number_disbursement: 1,
        scheduled_date: '2026-12-01',
        value: 100,
        state_id: 1,
        product_keys: ['new:p1'],
      },
    ];
    component.estuPreviosData.objetivos = objetivos;
    component.estuPreviosData.desembolsos = desembolsos;
    component.guardarEstudiosPrevios();
    expect(service.saveEstPrevios).toHaveBeenCalledWith(
      jasmine.objectContaining({ objetivos, desembolsos })
    );
  });

  it('actualiza el total de aportes FPN al cambiar la lista desde evaluación', () => {
    const component = TestBed.createComponent(EstudiosPreviosEspecifico).componentInstance;
    expect(component.totalAportesFpn).toBe(0);
    component.aportesFpn = [
      { adquisition_id: 1, pid_id: 1, activity_id: 1, complementary_value: 100 },
      { adquisition_id: 2, pid_id: 1, activity_id: 1, complementary_value: 200 },
    ];
    expect(component.totalAportesFpn).toBe(300);
    component.quitarAporteFpn(component.aportesFpn[0]);
    expect(component.totalAportesFpn).toBe(200);
  });
});
