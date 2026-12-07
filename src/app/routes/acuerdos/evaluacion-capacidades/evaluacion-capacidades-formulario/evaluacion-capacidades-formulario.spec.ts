import { TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '@core';
import { of, throwError } from 'rxjs';
import { CapacityAssessmentStateService } from 'src/app/services/CapacityAssessmentsStates.service';
import { EvaluacionCapacidadesService } from 'src/app/services/evaluacion-capacidades/evaluacion-capacidades.service';
import { ImplementersService } from 'src/app/services/implementers/implementers.service';
import { ModalitiesService } from 'src/app/services/modalidades.service';
import { PersonsService } from 'src/app/services/personas.service';
import { PidsService } from 'src/app/services/pids/pids.service';
import { PilaresService } from 'src/app/services/pilares/pilares.service';
import { ProgramsService } from 'src/app/services/programs.service';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { EvaluacionCapacidadesFormulario } from './evaluacion-capacidades-formulario';

describe('EvaluacionCapacidadesFormulario - consecutivo y PID', () => {
  let component: EvaluacionCapacidadesFormulario;
  let service: jasmine.SpyObj<EvaluacionCapacidadesService>;
  let snackBar: jasmine.SpyObj<MatSnackBar>;

  beforeEach(async () => {
    service = jasmine.createSpyObj('EvaluacionCapacidadesService', [
      'getCodigoNumeroMayor',
      'saveEvaCapacidades',
      'updateEvaCapacidades',
    ]);
    snackBar = jasmine.createSpyObj('MatSnackBar', ['open']);
    await TestBed.configureTestingModule({
      imports: [EvaluacionCapacidadesFormulario],
      providers: [
        { provide: EvaluacionCapacidadesService, useValue: service },
        { provide: MatSnackBar, useValue: snackBar },
        { provide: Router, useValue: { navigate: jasmine.createSpy('navigate') } },
        { provide: ActivatedRoute, useValue: { snapshot: { params: {} } } },
        { provide: AuthService, useValue: { user: () => of(null) } },
        ...[
          ImplementersService,
          PersonsService,
          CapacityAssessmentStateService,
          ProgramsService,
          PidsService,
          ModalitiesService,
          UsuariosService,
          PilaresService,
        ].map(provide => ({ provide, useValue: {} })),
      ],
    })
      .overrideComponent(EvaluacionCapacidadesFormulario, {
        set: { providers: [{ provide: MatSnackBar, useValue: snackBar }] },
      })
      .overrideTemplate(EvaluacionCapacidadesFormulario, '')
      .compileComponents();
    component = TestBed.createComponent(EvaluacionCapacidadesFormulario).componentInstance;
    component.implementers = [{ id: 4, acronym: 'ACT' }];
    component.evaCapacidadesData.implementer_id = 4;
  });

  it('envía PID nulo y usa el consecutivo válido al crear', () => {
    service.getCodigoNumeroMayor.and.returnValue(
      of({
        solicitud_exitosa: true,
        identity: 404,
        mensaje: '404',
      })
    );
    service.saveEvaCapacidades.and.returnValue(of({ solicitud_exitosa: false }));
    component.guardarEvaluacionCapacidades();
    expect(service.saveEvaCapacidades).toHaveBeenCalledWith(
      jasmine.objectContaining({
        code: 'ACT-405',
        pid_id: null,
      })
    );
  });

  it('no crea un registro si falla la consulta del consecutivo', () => {
    service.getCodigoNumeroMayor.and.returnValue(
      of({
        solicitud_exitosa: false,
        identity: 404,
        mensaje: '404: error',
      })
    );
    component.guardarEvaluacionCapacidades();
    expect(service.saveEvaCapacidades).not.toHaveBeenCalled();
    expect(snackBar.open).toHaveBeenCalledWith(
      'No fue posible obtener el consecutivo de evaluación',
      '',
      jasmine.anything()
    );
    expect(component.isLoading).toBeFalse();
  });

  it('no crea un registro cuando el servicio falla', () => {
    service.getCodigoNumeroMayor.and.returnValue(throwError(() => new Error('Error de conexión')));
    component.guardarEvaluacionCapacidades();
    expect(service.saveEvaCapacidades).not.toHaveBeenCalled();
    expect(snackBar.open).toHaveBeenCalledWith('Error de conexión', '', jasmine.anything());
  });

  it('mantiene el PID existente al editar', () => {
    component.guidEvaCapacidades = 'existente';
    component.evaCapacidadesData.codigo = 'ACT-123';
    component.evaCapacidadesData.pid_id = 7;
    service.updateEvaCapacidades.and.returnValue(of({ solicitud_exitosa: false }));
    component.guardarEvaluacionCapacidades();
    expect(service.updateEvaCapacidades).toHaveBeenCalledWith(
      'existente',
      jasmine.objectContaining({ code: 'ACT-123', pid_id: 7 })
    );
    expect(service.getCodigoNumeroMayor).not.toHaveBeenCalled();
  });
});
