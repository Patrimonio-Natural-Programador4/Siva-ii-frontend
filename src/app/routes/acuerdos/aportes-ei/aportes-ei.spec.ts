import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NgForm } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MtxDrawer } from '@ng-matero/extensions/drawer';
import { Subject, of, throwError } from 'rxjs';
import { ImplementerModel } from 'src/app/models/implementers';
import { ImplementersService } from 'src/app/services/implementers/implementers.service';
import { AporteEiDrawer } from './aporte-ei-drawer';
import { AportesEi } from './aportes-ei';

describe('Aportes EI', () => {
  let fixture: ComponentFixture<AporteEiDrawer>;
  let component: AporteEiDrawer;
  let service: jasmine.SpyObj<ImplementersService>;
  let snack: jasmine.SpyObj<MatSnackBar>;
  let drawer: { open: jasmine.Spy };
  const entidad = new ImplementerModel({
    id: 8,
    name: 'Entidad',
    acronym: 'EI',
    identification_number: '123',
  });
  const form = () => ({ invalid: false, control: { markAllAsTouched() {} } }) as NgForm;

  beforeEach(() => {
    service = jasmine.createSpyObj('ImplementersService', [
      'buscar',
      'saveImplementers',
      'getDocumentTypes',
      'getImplementerTypes',
    ]);
    service.getDocumentTypes.and.returnValue(of([]));
    service.getImplementerTypes.and.returnValue(of([]));
    snack = jasmine.createSpyObj('MatSnackBar', ['open']);
    drawer = jasmine.createSpyObj('MtxDrawer', ['open']);
    TestBed.configureTestingModule({
      imports: [AporteEiDrawer, AportesEi],
      providers: [
        { provide: ImplementersService, useValue: service },
        { provide: MatSnackBar, useValue: snack },
        { provide: MtxDrawer, useValue: drawer },
      ],
    });
    fixture = TestBed.createComponent(AporteEiDrawer);
    component = fixture.componentInstance;
  });

  it('habilita crear solo cuando la busqueda no encuentra entidades', () => {
    component.nombre = 'Entidad';
    service.buscar.and.returnValue(of([]));
    component.buscar(form());
    fixture.detectChanges();
    expect(component.sinResultados).toBeTrue();
    component.crear();
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('app-implementadora-formulario')).not.toBeNull();
    component.creando = false;
    service.buscar.and.returnValue(throwError(() => new Error('red')));
    component.buscar(form());
    expect(component.sinResultados).toBeFalse();
    component.crear();
    expect(component.creando).toBeFalse();
    expect(snack.open).toHaveBeenCalled();
  });

  it('selecciona la entidad encontrada y emite solo aportes enteros positivos', () => {
    component.nit = '123';
    service.buscar.and.returnValue(of([entidad]));
    component.buscar(form());
    expect(service.buscar).toHaveBeenCalledWith('123', '');
    expect(component.seleccionada).toEqual(entidad);
    const emit = spyOn(component.agregar, 'emit');
    for (const monto of [null, 0, -2, 1.5, 9007199254740992]) {
      component.monto = monto;
      component.agregarAporte(form());
    }
    expect(emit).not.toHaveBeenCalled();
    component.monto = 250;
    component.agregarAporte(form());
    expect(emit).toHaveBeenCalledWith({
      implementer_id: 8,
      complementary_value: 250,
      name: 'Entidad',
      acronym: 'EI',
      identification_number: '123',
    });
    component.limpiar();
    expect(component.seleccionada).toBeNull();
    expect(component.monto).toBeNull();
  });

  it('selecciona una entidad recien creada sin repetir la busqueda', () => {
    component.creando = true;
    service.saveImplementers.and.returnValue(
      of({
        solicitud_exitosa: true,
        identity: 15,
        mensaje: 'Creada',
      })
    );
    component.guardarEntidad(entidad);
    expect(component.seleccionada?.id).toBe(15);
    expect(component.creando).toBeFalse();
    expect(component.guardando).toBeFalse();
    expect(service.buscar).not.toHaveBeenCalled();
  });

  it('agrega en la tabla, evita duplicados y respeta el bloqueo', () => {
    const agregar = new Subject<{
      implementer_id: number;
      complementary_value: number;
      name: string;
      acronym: string;
    }>();
    const ref = {
      instance: { agregar, cerrar: new Subject<void>() },
      afterDismissed: () => new Subject<void>(),
      dismiss: jasmine.createSpy('dismiss'),
    };
    drawer.open.and.returnValue(ref);
    const section = TestBed.createComponent(AportesEi);
    const output = spyOn(section.componentInstance.aportesChange, 'emit');
    section.componentInstance.abrir();
    const aporte = { implementer_id: 8, complementary_value: 100, name: 'Entidad', acronym: 'EI' };
    agregar.next(aporte);
    expect(output).toHaveBeenCalledWith([aporte]);
    agregar.next(aporte);
    expect(section.componentInstance.aportes.length).toBe(1);
    section.componentInstance.disabled = true;
    section.componentInstance.quitar(aporte);
    expect(section.componentInstance.aportes.length).toBe(1);
    section.componentInstance.disabled = false;
    section.componentInstance.quitar(aporte);
    expect(output).toHaveBeenCalledWith([]);
    section.destroy();
  });

  it('muestra la suma en el pie y la actualiza al quitar aportes', () => {
    const section = TestBed.createComponent(AportesEi);
    const primero = { implementer_id: 1, complementary_value: 100, name: 'Uno', acronym: 'U' };
    const segundo = { implementer_id: 2, complementary_value: 200, name: 'Dos', acronym: 'D' };
    section.componentInstance.aportes = [primero, segundo];
    section.detectChanges();
    const footer = section.nativeElement.querySelector('tfoot') as HTMLElement;
    expect(footer.textContent).toContain('Total aportes EI');
    expect(footer.textContent).toContain('300');
    section.componentInstance.quitar(primero);
    section.detectChanges();
    expect(footer.textContent).toContain('200');
    section.componentInstance.quitar(segundo);
    section.detectChanges();
    expect(footer.textContent).toContain('0');
    section.destroy();
  });
});
