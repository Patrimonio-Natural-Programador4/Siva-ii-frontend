import { provideHttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { PageHeader } from '@shared';
import { of } from 'rxjs';
import { EvaluacionCapacidadesService } from 'src/app/services/evaluacion-capacidades/evaluacion-capacidades.service';
import { EstudiosPreviosFlujo } from './estudios-previos-flujo';

@Component({ selector: 'page-header', template: '' })
class PageHeaderStub {}

describe('EstudiosPreviosFlujo', () => {
  it('muestra los documentos de la evaluación asociada al estudio', () => {
    const evaluaciones = jasmine.createSpyObj('EvaluacionCapacidadesService', [
      'getDocumentosAsociados',
    ]);
    evaluaciones.getDocumentosAsociados.and.returnValue(
      of([{ id: 1, attachment_name: 'evaluacion.pdf' }])
    );
    TestBed.configureTestingModule({
      imports: [EstudiosPreviosFlujo],
      providers: [
        provideHttpClient(),
        provideRouter([]),
        provideNoopAnimations(),
        { provide: EvaluacionCapacidadesService, useValue: evaluaciones },
      ],
    }).overrideComponent(EstudiosPreviosFlujo, {
      remove: { imports: [PageHeader] },
      add: { imports: [PageHeaderStub] },
    });
    spyOn(EstudiosPreviosFlujo.prototype, 'ngOnInit');
    const fixture = TestBed.createComponent(EstudiosPreviosFlujo);
    fixture.componentInstance.estudio = { capacity_assessment_guid: 'evaluacion' };
    fixture.detectChanges();
    const headers: HTMLElement[] = Array.from(
      fixture.nativeElement.querySelectorAll('mat-step-header')
    );
    headers.find(header => header.textContent?.includes('Documentos asociados'))!.click();
    fixture.detectChanges();
    expect(evaluaciones.getDocumentosAsociados).toHaveBeenCalledWith('evaluacion');
    expect(fixture.nativeElement.textContent).toContain('evaluacion.pdf');
  });
});
