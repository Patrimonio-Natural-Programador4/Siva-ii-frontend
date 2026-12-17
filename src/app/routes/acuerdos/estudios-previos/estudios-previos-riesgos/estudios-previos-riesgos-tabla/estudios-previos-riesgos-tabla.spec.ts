import { TestBed } from '@angular/core/testing';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { of } from 'rxjs';
import { RisksModel } from 'src/app/models/risks';
import { RisksService } from 'src/app/services/risks.service';
import { EstudiosPreviosRiesgosTabla } from './estudios-previos-riesgos-tabla';

describe('EstudiosPreviosRiesgosTabla', () => {
  it('agrega, edita y quita riesgos temporales sin llamar al servidor', () => {
    const dialog = jasmine.createSpyObj('MatDialog', ['open']);
    const service = jasmine.createSpyObj('RisksService', ['get_by_previous_studies']);
    const original = { risk: 'Riesgo', mitigation: 'Mitigación' };
    const editado = { risk: 'Riesgo editado', mitigation: 'Mitigación' };
    dialog.open.and.returnValues(
      { afterClosed: () => of(original) },
      { afterClosed: () => of(editado) }
    );
    TestBed.configureTestingModule({
      imports: [EstudiosPreviosRiesgosTabla],
      providers: [
        { provide: MatDialog, useValue: dialog },
        { provide: MatSnackBar, useValue: jasmine.createSpyObj('MatSnackBar', ['open']) },
        { provide: RisksService, useValue: service },
      ],
    });
    const fixture = TestBed.createComponent(EstudiosPreviosRiesgosTabla);
    fixture.componentRef.setInput('permitirTemporales', true);
    let riesgos: RisksModel[] = [];
    fixture.componentInstance.riesgosTemporalesChange.subscribe(value => {
      riesgos = value;
      fixture.componentRef.setInput('riesgosTemporales', value);
    });
    fixture.detectChanges();
    fixture.componentInstance.agregarRiesgo();
    fixture.detectChanges();
    expect(riesgos).toEqual([original]);
    expect(fixture.nativeElement.textContent).toContain('Riesgo');
    fixture.componentInstance.editarRiesgo(original);
    fixture.detectChanges();
    expect(riesgos).toEqual([editado]);
    fixture.componentInstance.quitarRiesgo(editado);
    expect(riesgos).toEqual([]);
    expect(service.get_by_previous_studies).not.toHaveBeenCalled();
    expect(dialog.open.calls.first().args[1]?.data).toEqual(
      jasmine.objectContaining({ temporal: true })
    );
  });

  it('mantiene la recarga de riesgos del estudio guardado', () => {
    const dialog = jasmine.createSpyObj('MatDialog', ['open']);
    dialog.open.and.returnValue({ afterClosed: () => of(true) });
    const service = jasmine.createSpyObj('RisksService', ['get_by_previous_studies']);
    service.get_by_previous_studies.and.returnValue(of([]));
    TestBed.configureTestingModule({
      imports: [EstudiosPreviosRiesgosTabla],
      providers: [
        { provide: MatDialog, useValue: dialog },
        { provide: MatSnackBar, useValue: jasmine.createSpyObj('MatSnackBar', ['open']) },
        { provide: RisksService, useValue: service },
      ],
    });
    const fixture = TestBed.createComponent(EstudiosPreviosRiesgosTabla);
    fixture.componentRef.setInput('estudioPrevioId', 7);
    fixture.detectChanges();
    fixture.componentInstance.agregarRiesgo();
    expect(service.get_by_previous_studies).toHaveBeenCalledTimes(2);
    expect(dialog.open.calls.first().args[1]?.data).toEqual(
      jasmine.objectContaining({ estudioPrevioId: 7, temporal: false })
    );
  });
});
