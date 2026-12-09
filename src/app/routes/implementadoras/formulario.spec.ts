import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { of, throwError } from 'rxjs';
import { ImplementerModel } from 'src/app/models/implementers';
import { ImplementersService } from 'src/app/services/implementers/implementers.service';
import { ImplementadoraFormulario } from './formulario';

describe('ImplementadoraFormulario', () => {
  let fixture: ComponentFixture<ImplementadoraFormulario>;
  let component: ImplementadoraFormulario;
  let service: jasmine.SpyObj<ImplementersService>;
  let snackBar: jasmine.SpyObj<MatSnackBar>;

  beforeEach(async () => {
    service = jasmine.createSpyObj('ImplementersService', [
      'getDocumentTypes',
      'getImplementerTypes',
    ]);
    service.getDocumentTypes.and.returnValue(of([{ id: 1, name: 'NIT' }]));
    service.getImplementerTypes.and.returnValue(of([{ id: 2, name: 'Nacional' }]));
    snackBar = jasmine.createSpyObj('MatSnackBar', ['open']);
    await TestBed.configureTestingModule({
      imports: [ImplementadoraFormulario],
      providers: [
        { provide: ImplementersService, useValue: service },
        { provide: MatSnackBar, useValue: snackBar },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(ImplementadoraFormulario);
    component = fixture.componentInstance;
    component.implementadora = new ImplementerModel({
      name: 'Entidad',
      acronym: 'ENT',
      identification_type: 1,
      type_id: 2,
    });
  });

  it('emite el formulario completo sin perder la precisión de la identificación', async () => {
    component.implementadora.identification_number = '9223372036854775807';
    const guardar = spyOn(component.guardar, 'emit');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));
    expect(guardar).toHaveBeenCalledWith(
      jasmine.objectContaining({
        name: 'Entidad',
        identification_number: '9223372036854775807',
        type_id: 2,
      })
    );
  });

  it('impide guardar si falta un campo obligatorio', async () => {
    component.implementadora.name = '';
    const guardar = spyOn(component.guardar, 'emit');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));
    expect(guardar).not.toHaveBeenCalled();
  });

  it('informa y bloquea el guardado si fallan los catálogos', () => {
    service.getDocumentTypes.and.returnValue(throwError(() => new Error('Error')));
    fixture.detectChanges();
    expect(component.catalogosCargados).toBeFalse();
    expect(snackBar.open).toHaveBeenCalled();
  });
});
