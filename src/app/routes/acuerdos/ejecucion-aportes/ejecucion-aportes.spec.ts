import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component } from '@angular/core';
import { By } from '@angular/platform-browser';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MtxDrawer } from '@ng-matero/extensions/drawer';
import { Subject } from 'rxjs';
import { AporteEi } from 'src/app/models/aportes-ei';
import { EjecucionAporte, errorEjecucion } from 'src/app/models/ejecucion-aportes';
import { AporteFpn } from 'src/app/models/fuentes';
import { EjecucionAportes } from './ejecucion-aportes';
import { EjecucionDrawer } from './ejecucion-drawer';
import { TablaEjecucion } from './tabla-ejecucion';

const fuentes: AporteFpn[] = [
  {
    adquisition_id: 11,
    pid_id: 3,
    activity_id: 4,
    complementary_value: 100,
    pid_name: 'PID A',
    activity_code: '1.1.1.1',
  },
  {
    adquisition_id: 12,
    pid_id: 3,
    activity_id: 4,
    complementary_value: 200,
    pid_name: 'PID A',
    activity_code: '1.1.1.1',
  },
];
const entidades: AporteEi[] = [
  { implementer_id: 1, name: 'Entidad A', acronym: 'EA', complementary_value: 50 },
  { implementer_id: 2, name: 'Entidad B', acronym: 'EB', complementary_value: 50 },
];
const ejecucion: EjecucionAporte[] = [
  {
    adquisition_id: 11,
    valores: [
      { implementer_id: 96, value: 40 },
      { implementer_id: 1, value: 60 },
      { implementer_id: 2, value: 0 },
    ],
  },
  {
    adquisition_id: 12,
    valores: [
      { implementer_id: 96, value: 0 },
      { implementer_id: 1, value: 0 },
      { implementer_id: 2, value: 200 },
    ],
  },
];

describe('Ejecución de aportes', () => {
  let fixture: ComponentFixture<EjecucionDrawer>;
  let snack: jasmine.SpyObj<MatSnackBar>;

  beforeEach(() => {
    snack = jasmine.createSpyObj('MatSnackBar', ['open']);
    TestBed.configureTestingModule({
      imports: [EjecucionDrawer, EjecucionAportes],
      providers: [{ provide: MatSnackBar, useValue: snack }],
    });
    fixture = TestBed.createComponent(EjecucionDrawer);
    fixture.componentInstance.fuentes = fuentes;
    fixture.componentInstance.entidades = entidades;
    fixture.componentInstance.ejecucion = ejecucion;
    fixture.componentInstance.preparar();
    fixture.detectChanges();
  });

  it('muestra una sola tabla con columnas dinámicas y totales por fila, columna y general', () => {
    const text = fixture.nativeElement.textContent;
    expect(fixture.nativeElement.querySelectorAll('table').length).toBe(1);
    expect(text).toContain('Ejecución de aportes');
    expect(text).toContain('Valor ejecuta EA');
    expect(text).toContain('Valor ejecuta EB');
    const table = fixture.nativeElement.querySelector('app-tabla-ejecucion');
    expect(table.querySelectorAll('tbody tr').length).toBe(2);
    expect(table.querySelectorAll('input').length).toBe(6);
    const instance = TestBed.createComponent(TablaEjecucion).componentInstance;
    instance.fuentes = fuentes;
    instance.ejecucion = ejecucion;
    expect(instance.totalFila(11)).toBe(100);
    expect(instance.totalFila(12)).toBe(200);
    expect(instance.totalEntidad(96)).toBe(40);
    expect(instance.totalEntidad(1)).toBe(60);
    expect(instance.totalEntidad(2)).toBe(200);
    expect(instance.totalAportes).toBe(300);
    expect(instance.totalEjecucion).toBe(300);
  });

  it('trabaja sobre una copia y no deja guardar una fila desbalanceada aunque el total global coincida', () => {
    const drawer = fixture.componentInstance;
    const emit = spyOn(drawer.guardar, 'emit');
    drawer.borrador[0].valores[0].value = 50;
    drawer.borrador[1].valores[0].value = -10;
    drawer.confirmar();
    expect(emit).not.toHaveBeenCalled();
    drawer.borrador[1].valores[0].value = 10;
    drawer.borrador[1].valores[2].value = 180;
    drawer.confirmar();
    expect(emit).not.toHaveBeenCalled();
    expect(ejecucion[0].valores[0].value).toBe(40);
    drawer.borrador[0].valores[0].value = 40;
    drawer.borrador[1].valores[2].value = 190;
    drawer.confirmar();
    expect(emit).toHaveBeenCalled();
  });

  it('detecta valores inválidos, entidades retiradas y cambios en las fuentes', () => {
    expect(errorEjecucion(fuentes, entidades, ejecucion)).toBeNull();
    expect(errorEjecucion(fuentes, entidades.slice(0, 1), ejecucion)).not.toBeNull();
    expect(errorEjecucion(fuentes.slice(0, 1), entidades, ejecucion)).not.toBeNull();
    for (const value of [null, 1.5, -1, 9007199254740992]) {
      fixture.componentInstance.borrador[0].valores[0].value = value;
      expect(fixture.componentInstance.error).not.toBeNull();
    }
    expect(errorEjecucion(fuentes, entidades, [ejecucion[0], ejecucion[0]])).not.toBeNull();
  });
});

describe('Sección de ejecución', () => {
  @Component({
    imports: [EjecucionAportes],
    template: `
      <app-ejecucion-aportes
        [fuentes]="fuentes"
        [entidades]="entidades"
        [ejecucion]="distribucion"
        (ejecucionChange)="distribucion = $event"
      />
    `,
  })
  class Host {
    fuentes = fuentes;
    entidades = entidades;
    distribucion: EjecucionAporte[] | undefined;
  }

  it('abre desde la derecha, publica al guardar y permite limpiar tras retirar todas las fuentes', () => {
    const dismissed = new Subject<void>();
    const ref = {
      instance: {
        fuentes,
        entidades,
        ejecucion,
        preparar: jasmine.createSpy('preparar'),
        guardar: new Subject<EjecucionAporte[]>(),
        cerrar: new Subject<void>(),
      },
      afterDismissed: () => dismissed,
      dismiss: jasmine.createSpy('dismiss').and.callFake(() => dismissed.next()),
    };
    const drawer = { open: jasmine.createSpy('open').and.returnValue(ref) };
    TestBed.configureTestingModule({
      imports: [Host],
      providers: [{ provide: MtxDrawer, useValue: drawer }],
    });
    const host = TestBed.createComponent(Host);
    host.detectChanges();
    const section: EjecucionAportes = host.debugElement.query(
      By.directive(EjecucionAportes)
    ).componentInstance;
    expect(host.nativeElement.querySelector('app-tabla-ejecucion')).toBeNull();
    section.abrir();
    expect(drawer.open).toHaveBeenCalledWith(EjecucionDrawer, { position: 'right', width: '95vw' });
    ref.instance.guardar.next(ejecucion);
    host.detectChanges();
    expect(host.componentInstance.distribucion).toEqual(ejecucion);
    expect(host.nativeElement.querySelectorAll('app-tabla-ejecucion tbody tr').length).toBe(2);
    expect(host.nativeElement.querySelector('app-tabla-ejecucion').textContent).toContain(
      'Valor ejecuta EA'
    );
    expect(ref.dismiss).toHaveBeenCalled();
    host.componentInstance.fuentes = [];
    host.detectChanges();
    expect(section.puedeAbrir).toBeTrue();
    section.disabled = true;
    section.abrir();
    expect(drawer.open).toHaveBeenCalledTimes(1);
    host.destroy();
  });
});
