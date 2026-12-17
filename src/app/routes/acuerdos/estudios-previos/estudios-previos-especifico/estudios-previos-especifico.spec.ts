import { provideHttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { MtxDrawer } from '@ng-matero/extensions/drawer';
import { EstudiosPreviosService } from 'src/app/services/estudios-previos/estudios-previos.service';
import { ImplementersService } from 'src/app/services/implementers/implementers.service';
import { EvaluacionCapacidadesService } from 'src/app/services/evaluacion-capacidades/evaluacion-capacidades.service';
import { ProgramsService } from 'src/app/services/programs.service';
import { PersonsService } from 'src/app/services/personas.service';
import { CapacityAssessmentStateService } from 'src/app/services/CapacityAssessmentsStates.service';
import { AgreementsService } from 'src/app/services/agreements/agreements';
import { AgreementTypes } from 'src/app/services/agreement-types/agreement-types';
import { ModalitiesService } from 'src/app/services/modalidades.service';
import { EstudiosPreviosEspecifico } from './estudios-previos-especifico';
import { PageHeader } from '@shared';
import { of } from 'rxjs';

@Component({ selector: 'page-header', template: '' })
class PageHeaderStub {}

describe('Estudios previos desde evaluación', () => {
  it('muestra y permite navegar los pasos adicionales', () => {
    const drawer = jasmine.createSpyObj('MtxDrawer', ['open']);
    const estudios = jasmine.createSpyObj('EstudiosPreviosService', ['saveEstPrevios']);
    estudios.saveEstPrevios.and.returnValue(of({ solicitud_exitosa: false }));
    TestBed.configureTestingModule({
      imports: [EstudiosPreviosEspecifico],
      providers: [
        provideHttpClient(),
        provideRouter([]),
        provideNoopAnimations(),
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { params: {}, paramMap: { get: () => null } } },
        },
        { provide: MtxDrawer, useValue: drawer },
        { provide: EstudiosPreviosService, useValue: estudios },
        ...[
          ImplementersService,
          EvaluacionCapacidadesService,
          ProgramsService,
          PersonsService,
          CapacityAssessmentStateService,
          AgreementsService,
          AgreementTypes,
          ModalitiesService,
        ].map(provide => ({ provide, useValue: {} })),
      ],
    }).overrideComponent(EstudiosPreviosEspecifico, {
      remove: { imports: [PageHeader] },
      add: { imports: [PageHeaderStub] },
    });
    spyOn(EstudiosPreviosEspecifico.prototype, 'ngOnInit');
    const fixture = TestBed.createComponent(EstudiosPreviosEspecifico);
    fixture.componentInstance.evaluacion = {
      guid: 'evaluacion',
      id: 5,
      pid: 'PID anterior',
      pillar: 'Pilar de prueba',
    };
    fixture.detectChanges();
    const filaPilar = Array.from<HTMLElement>(
      fixture.nativeElement.querySelectorAll('.row_a')
    ).find(row => row.querySelector('.info_b')?.textContent?.trim() === 'Pilar');
    expect(filaPilar?.querySelector('.info_a')?.textContent).toContain('Pilar de prueba');
    expect(filaPilar?.textContent).not.toContain('PID anterior');
    const headers: HTMLElement[] = Array.from(
      fixture.nativeElement.querySelectorAll('mat-step-header')
    );
    for (const label of ['Riesgos', 'Objetivos, Actividades y Productos', 'Desembolsos']) {
      expect(headers.some(header => header.textContent?.includes(label))).toBeTrue();
    }
    headers.find(header => header.textContent?.includes('Riesgos'))!.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Guarda primero el estudio previo');
    headers
      .find(header => header.textContent?.includes('Objetivos, Actividades y Productos'))!
      .click();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Agregar objetivo');
    drawer.open.and.returnValue({ afterDismissed: () => of({ code: '', product: 'Objetivo' }) });
    const buttons = () =>
      Array.from<HTMLButtonElement>(fixture.nativeElement.querySelectorAll('button'));
    buttons()
      .find(button => button.textContent?.includes('Agregar objetivo'))!
      .click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.products-tree').textContent).toContain('Objetivo');
    headers.find(header => header.textContent?.includes('Desembolsos'))!.click();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Agregar desembolso');
    const desembolso = {
      number_disbursement: 1,
      scheduled_date: '2026-12-01',
      value: 100,
      state_id: 1,
      product_keys: [],
    };
    drawer.open.and.returnValue({ afterDismissed: () => of(desembolso) });
    buttons()
      .find(button => button.textContent?.includes('Agregar desembolso'))!
      .click();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.disbursement-row').textContent).toContain('#1');
    fixture.componentInstance.guardarEstudiosPrevios();
    expect(estudios.saveEstPrevios).toHaveBeenCalledWith(
      jasmine.objectContaining({
        objetivos: [jasmine.objectContaining({ product: 'Objetivo' })],
        desembolsos: [desembolso],
      })
    );
    fixture.destroy();
  });
});
