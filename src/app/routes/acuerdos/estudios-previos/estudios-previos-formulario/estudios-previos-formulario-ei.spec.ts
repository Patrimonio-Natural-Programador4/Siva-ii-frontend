import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { MtxDrawer, MtxDrawerRef } from '@ng-matero/extensions/drawer';
import { PageHeader } from '@shared';
import { of, Subject } from 'rxjs';
import { EstudiosPreviosService } from 'src/app/services/estudios-previos/estudios-previos.service';
import { ImplementersService } from 'src/app/services/implementers/implementers.service';
import { EvaluacionCapacidadesService } from 'src/app/services/evaluacion-capacidades/evaluacion-capacidades.service';
import { ProgramsService } from 'src/app/services/programs.service';
import { EstudiosPreviosFormulario } from './estudios-previos-formulario';
import { Fuentes } from '../../fuentes/fuentes';
import { AporteFpn } from 'src/app/models/fuentes';
import { FuentesService } from 'src/app/services/fuentes/fuentes.service';
import { PidsService } from 'src/app/services/pids/pids.service';

@Component({ selector: 'page-header', template: '' })
class PageHeaderStub {}

describe('EstudiosPreviosFormulario - campos EI', () => {
  let estudios: jasmine.SpyObj<EstudiosPreviosService>;
  let drawer: jasmine.SpyObj<MtxDrawer>;

  beforeEach(() => {
    drawer = jasmine.createSpyObj<MtxDrawer>('drawer', ['open']);
    estudios = jasmine.createSpyObj<EstudiosPreviosService>('estudios', [
      'saveEstPrevios',
      'updateEstPrevios',
      'getPorGuid',
      'getEstadosDesembolso',
    ]);
    estudios.getEstadosDesembolso.and.returnValue(of([]));
    TestBed.configureTestingModule({
      imports: [EstudiosPreviosFormulario, Fuentes],
      providers: [
        provideRouter([]),
        provideNoopAnimations(),
        { provide: ActivatedRoute, useValue: { snapshot: { params: {} } } },
        { provide: MtxDrawer, useValue: drawer },
        { provide: FuentesService, useValue: {} },
        { provide: PidsService, useValue: {} },
        { provide: EstudiosPreviosService, useValue: estudios },
        { provide: ImplementersService, useValue: { getImplementers: () => of([]) } },
        { provide: EvaluacionCapacidadesService, useValue: { getEvaCapacidades: () => of([]) } },
        { provide: ProgramsService, useValue: { getPrograms: () => of([]) } },
      ],
    }).overrideComponent(EstudiosPreviosFormulario, {
      remove: { imports: [PageHeader] },
      add: { imports: [PageHeaderStub] },
    });
  });

  it('enlaza contacto e integrantes EI y los envia al crear', async () => {
    const fixture = TestBed.createComponent(EstudiosPreviosFormulario);
    fixture.detectChanges();
    await fixture.whenStable();
    const contact: HTMLTextAreaElement = fixture.nativeElement.querySelector('#contact_ei');
    const participants: HTMLTextAreaElement =
      fixture.nativeElement.querySelector('#participants_ei');
    expect(contact.labels![0].textContent).toContain('Contacto EI');
    expect(participants.labels![0].textContent).toContain('Integrantes EI');
    contact.value = 'Ana - ana@example.org';
    participants.value = 'Ana\nLuis';
    contact.dispatchEvent(new Event('input'));
    participants.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    estudios.saveEstPrevios.and.returnValue(of({ solicitud_exitosa: false, mensaje: 'Prueba' }));
    fixture.componentInstance.guardarEstudiosPrevios(false);
    expect(estudios.saveEstPrevios).toHaveBeenCalledWith(
      jasmine.objectContaining({
        contact_ei: 'Ana - ana@example.org',
        participants_ei: 'Ana\nLuis',
      })
    );
  });

  it('recupera los campos EI al editar y envia los cambios', async () => {
    TestBed.overrideProvider(ActivatedRoute, {
      useValue: { snapshot: { params: { guid: 'estudio-prueba' } } },
    });
    estudios.getPorGuid.and.returnValue(
      of({ guid: 'estudio-prueba', contact_ei: 'Ana', participants_ei: 'Ana\nLuis' })
    );
    const fixture = TestBed.createComponent(EstudiosPreviosFormulario);
    fixture.detectChanges();
    await fixture.whenStable();
    const contact: HTMLTextAreaElement = fixture.nativeElement.querySelector('#contact_ei');
    const participants: HTMLTextAreaElement =
      fixture.nativeElement.querySelector('#participants_ei');
    expect(contact.value).toBe('Ana');
    expect(participants.value).toBe('Ana\nLuis');
    contact.value = 'Nuevo contacto';
    participants.value = '';
    contact.dispatchEvent(new Event('input'));
    participants.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    estudios.updateEstPrevios.and.returnValue(of({ solicitud_exitosa: false, mensaje: 'Prueba' }));
    fixture.componentInstance.guardarEstudiosPrevios(false);
    expect(estudios.updateEstPrevios).toHaveBeenCalledWith(
      jasmine.objectContaining({ contact_ei: 'Nuevo contacto', participants_ei: '' })
    );
    expect(estudios.saveEstPrevios).not.toHaveBeenCalled();
  });

  it('recupera aportes, abre fuentes y guarda las altas y bajas al editar', async () => {
    TestBed.overrideProvider(ActivatedRoute, {
      useValue: { snapshot: { params: { guid: 'estudio-prueba' } } },
    });
    const existente: AporteFpn = {
      id: 1,
      adquisition_id: 10,
      pid_id: 2,
      activity_id: 4,
      complementary_value: 100,
      pid_name: 'PID existente',
    };
    estudios.getPorGuid.and.returnValue(
      of({
        guid: 'estudio-prueba',
        aportes_fpn: [existente],
      })
    );
    const ref = jasmine.createSpyObj<MtxDrawerRef<Fuentes>>(
      'fuentesRef',
      ['afterDismissed', 'dismiss'],
      {
        instance: TestBed.createComponent(Fuentes).componentInstance,
      }
    );
    ref.afterDismissed.and.returnValue(new Subject<undefined>());
    drawer.open.and.returnValue(ref);
    const fixture = TestBed.createComponent(EstudiosPreviosFormulario);
    fixture.detectChanges();
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;
    const headers = Array.from(root.querySelectorAll<HTMLElement>('mat-step-header'));
    expect(headers[1].textContent).toContain('Aspectos Financieros');
    expect(headers[2].textContent).toContain('Aportes');
    headers[2].click();
    fixture.detectChanges();
    expect(root.textContent).toContain('PID existente');
    const footer = root.querySelector('tr.mat-mdc-footer-row') as HTMLElement;
    expect(footer.textContent).toContain('100');
    const abrir = Array.from(root.querySelectorAll<HTMLButtonElement>('button')).find(button =>
      button.textContent?.includes('Agregar aportes FPN')
    )!;
    abrir.click();
    expect<unknown>(drawer.open.calls.mostRecent().args[0]).toBe(Fuentes);
    expect(drawer.open.calls.mostRecent().args[1]).toEqual(
      jasmine.objectContaining({ position: 'right' })
    );
    ref.instance.agregar.emit(existente);
    expect(ref.dismiss).not.toHaveBeenCalled();
    expect(fixture.componentInstance.estuPreviosData.aportes_fpn?.length).toBe(1);
    const nuevo: AporteFpn = {
      adquisition_id: 20,
      pid_id: 3,
      activity_id: 5,
      complementary_value: 200,
      pid_name: 'PID nuevo',
    };
    ref.instance.agregar.emit(nuevo);
    fixture.detectChanges();
    expect(ref.dismiss).toHaveBeenCalled();
    expect(root.textContent).toContain('PID nuevo');
    expect(footer.textContent).toContain('300');
    expect(estudios.updateEstPrevios).not.toHaveBeenCalled();
    root.querySelector<HTMLButtonElement>('[aria-label="Quitar aporte FPN"]')!.click();
    fixture.detectChanges();
    expect(footer.textContent).toContain('200');
    estudios.updateEstPrevios.and.returnValue(of({ solicitud_exitosa: false, mensaje: 'Prueba' }));
    fixture.componentInstance.guardarEstudiosPrevios(false);
    expect(estudios.updateEstPrevios).toHaveBeenCalledWith(
      jasmine.objectContaining({
        guid: 'estudio-prueba',
        aportes_fpn: [nuevo],
      })
    );
    fixture.componentInstance.quitarAporteFpn(nuevo);
    fixture.componentInstance.guardarEstudiosPrevios(false);
    expect(estudios.updateEstPrevios.calls.mostRecent().args[0].aportes_fpn).toEqual([]);
    expect(estudios.saveEstPrevios).not.toHaveBeenCalled();
  });
});
