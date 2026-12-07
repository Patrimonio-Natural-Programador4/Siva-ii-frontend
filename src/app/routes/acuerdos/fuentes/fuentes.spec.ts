import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { environment } from '@env/environment';
import { of } from 'rxjs';
import { AcquisitionsListSP } from 'src/app/models/acquisitions';
import { FuentesService } from 'src/app/services/fuentes/fuentes.service';
import { PidsService } from 'src/app/services/pids/pids.service';
import { Fuentes } from './fuentes';

describe('Fuentes', () => {
  let fixture: ComponentFixture<Fuentes>;
  let component: Fuentes;
  let service: jasmine.SpyObj<FuentesService>;
  const rows: AcquisitionsListSP[] = [
    {
      id: 11,
      pid_id: 2,
      activity_id: 4,
      pillar_name: 'Pilar 1',
      activity_code: '1.1.1.1',
      activity_description: 'Actividad uno',
      appropriate_pending: 100,
    },
    {
      id: 12,
      pid_id: 2,
      activity_id: 5,
      pillar_name: 'Pilar 2',
      activity_code: '1.1.1.2',
      activity_description: 'Actividad dos',
      appropriate_pending: 50,
    },
  ];

  beforeEach(async () => {
    service = jasmine.createSpyObj('FuentesService', ['getActividades', 'buscar']);
    service.getActividades.and.returnValue(
      of([{ id: 4, code: '1.1.1.1', description: 'Actividad uno' }])
    );
    service.buscar.and.returnValue(of(rows));
    await TestBed.configureTestingModule({
      imports: [Fuentes],
      providers: [
        { provide: FuentesService, useValue: service },
        { provide: PidsService, useValue: { getPids: () => of([{ id: 2, name: 'PID prueba' }]) } },
        { provide: MatSnackBar, useValue: jasmine.createSpyObj('MatSnackBar', ['open']) },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(Fuentes);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('exige un filtro y permite buscar únicamente por PID o únicamente por actividad', () => {
    component.buscar();
    expect(service.buscar).not.toHaveBeenCalled();
    component.pidId = 2;
    component.buscar();
    expect(service.buscar).toHaveBeenCalledWith(null, 2);
    component.pidId = null;
    component.actividadId = 4;
    component.buscar();
    expect(service.buscar).toHaveBeenCalledWith(4, null);
    expect(component.actividades[0].label).toBe('1.1.1.1 - Actividad uno');
  });

  it('muestra la tabla, permite una única selección y valida el máximo de la fila seleccionada', async () => {
    component.pidId = 2;
    component.buscar();
    fixture.detectChanges();
    await fixture.whenStable();
    const root: HTMLElement = fixture.nativeElement;
    expect(root.textContent).toContain('PID prueba');
    expect(root.textContent).toContain('Actividad uno');
    const radios = root.querySelectorAll<HTMLInputElement>('input[type=radio]');
    radios[0].click();
    fixture.detectChanges();
    radios[1].click();
    fixture.detectChanges();
    expect(root.querySelectorAll('input[type=radio]:checked').length).toBe(1);
    expect(component.maximo).toBe(50);
    const agregar = spyOn(component.agregar, 'emit');
    const amount = root.querySelector<HTMLInputElement>('#fuente-monto')!;
    const form = amount.closest('form')!;
    amount.value = '51';
    amount.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    await fixture.whenStable();
    form.dispatchEvent(new Event('submit'));
    expect(agregar).not.toHaveBeenCalled();
    amount.value = '50';
    amount.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    await fixture.whenStable();
    form.dispatchEvent(new Event('submit'));
    expect(agregar).toHaveBeenCalledWith(
      jasmine.objectContaining({
        adquisition_id: 12,
        pid_id: 2,
        activity_id: 5,
        complementary_value: 50,
      })
    );
    component.limpiarResultados();
    expect(component.seleccionada).toBeNull();
    expect(component.monto).toBeNull();
  });
});

describe('FuentesService', () => {
  let service: FuentesService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(FuentesService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('solicita solo actividades del nivel 4 y aplica los filtros fijos al buscar fuentes', () => {
    service.getActividades().subscribe();
    const activities = http.expectOne(req => req.url === `${environment.apiUrl2}/actividades`);
    expect(activities.request.params.get('nivel')).toBe('4');
    activities.flush([]);
    service.buscar(4, null).subscribe();
    const request = http.expectOne(
      req => req.url === `${environment.apiUrl2}/adquisiciones/filtro`
    );
    expect(request.request.params.get('actividad')).toBe('4');
    expect(request.request.params.get('implementer_id')).toBe('96');
    expect(request.request.params.get('filter_status')).toBe('true');
    expect(request.request.params.get('page')).toBe('-1');
    request.flush([]);
  });
});
