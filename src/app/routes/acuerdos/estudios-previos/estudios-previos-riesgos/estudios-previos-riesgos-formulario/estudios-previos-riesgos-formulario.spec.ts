import { TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { RisksService } from 'src/app/services/risks.service';
import { EstudiosPreviosRiesgosFormulario } from './estudios-previos-riesgos-formulario';

describe('EstudiosPreviosRiesgosFormulario', () => {
  it('devuelve el riesgo temporal sin realizar solicitudes y valida campos requeridos', () => {
    const dialog = jasmine.createSpyObj('MatDialogRef', ['close']);
    const service = jasmine.createSpyObj('RisksService', ['save_risk', 'update_risk']);
    TestBed.configureTestingModule({
      imports: [EstudiosPreviosRiesgosFormulario],
      providers: [
        { provide: MAT_DIALOG_DATA, useValue: { temporal: true } },
        { provide: MatDialogRef, useValue: dialog },
        { provide: RisksService, useValue: service },
        { provide: MatSnackBar, useValue: jasmine.createSpyObj('MatSnackBar', ['open']) },
      ],
    });
    const component = TestBed.createComponent(EstudiosPreviosRiesgosFormulario).componentInstance;
    component.guardar();
    expect(dialog.close).not.toHaveBeenCalled();
    component.form.setValue({ risk: 'Riesgo', mitigation: 'Mitigación' });
    component.guardar();
    expect(dialog.close).toHaveBeenCalledWith(
      jasmine.objectContaining({ risk: 'Riesgo', mitigation: 'Mitigación' })
    );
    expect(service.save_risk).not.toHaveBeenCalled();
    expect(service.update_risk).not.toHaveBeenCalled();
  });
});
