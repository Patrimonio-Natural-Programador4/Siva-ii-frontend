import { TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { of, Subject, throwError } from 'rxjs';
import { EvaluacionCapacidadesService } from 'src/app/services/evaluacion-capacidades/evaluacion-capacidades.service';
import { DocumentosEvaluacion } from './documentos-evaluacion';

describe('DocumentosEvaluacion', () => {
  const service = jasmine.createSpyObj<EvaluacionCapacidadesService>('evaluacion', [
    'getDocumentosAsociados',
    'obtenerArchivoAsociado',
  ]);
  const snackBar = jasmine.createSpyObj<MatSnackBar>('snackBar', ['open']);

  beforeEach(() => {
    service.getDocumentosAsociados.calls.reset();
    service.obtenerArchivoAsociado.calls.reset();
    snackBar.open.calls.reset();
    TestBed.configureTestingModule({
      imports: [DocumentosEvaluacion],
      providers: [
        { provide: EvaluacionCapacidadesService, useValue: service },
        { provide: MatSnackBar, useValue: snackBar },
      ],
    });
  });

  it('muestra documentos y permite descargar o abrir solo los PDF', () => {
    service.getDocumentosAsociados.and.returnValue(
      of([
        {
          id: 1,
          attachment_name: 'evaluacion.PDF',
          document_type_description: 'Informe',
          observations: 'Final',
        },
        { id: 2, attachment_name: 'datos.xlsx' },
      ])
    );
    service.obtenerArchivoAsociado.and.returnValue(of(new Blob(['contenido'])));
    spyOn(URL, 'createObjectURL').and.returnValue('blob:documento');
    spyOn(URL, 'revokeObjectURL');
    spyOn(HTMLAnchorElement.prototype, 'click');
    const fixture = TestBed.createComponent(DocumentosEvaluacion);
    fixture.componentRef.setInput('evaluacionGuid', 'guid-evaluacion');
    fixture.detectChanges();

    expect(service.getDocumentosAsociados).toHaveBeenCalledOnceWith('guid-evaluacion');
    const tabla: HTMLElement = fixture.nativeElement.querySelector('table');
    expect(tabla.textContent).toContain('Informe');
    expect(tabla.textContent).toContain('evaluacion.PDF');
    expect(tabla.textContent).toContain('Final');
    expect(tabla.querySelectorAll('[aria-label="Ver PDF"]').length).toBe(1);
    expect(tabla.querySelectorAll('[aria-label="Descargar documento"]').length).toBe(2);
    (tabla.querySelector('[aria-label="Descargar documento"]') as HTMLButtonElement).click();
    expect(service.obtenerArchivoAsociado).toHaveBeenCalledWith('guid-evaluacion', 1, true);
    expect(HTMLAnchorElement.prototype.click).toHaveBeenCalled();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:documento');
  });

  it('distingue carga, error y vacío, y permite reintentar', () => {
    const pendiente = new Subject<never[]>();
    service.getDocumentosAsociados.and.returnValues(
      pendiente,
      throwError(() => new Error('Error')),
      of([])
    );
    const fixture = TestBed.createComponent(DocumentosEvaluacion);
    fixture.componentRef.setInput('evaluacionGuid', 'uno');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Cargando documentos');
    pendiente.error(new Error('Error'));
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('No se pudieron cargar');
    fixture.componentInstance.cargar();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('No se pudieron cargar');
    fixture.componentInstance.cargar();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('No hay documentos asociados');
    fixture.componentRef.setInput('evaluacionGuid', null);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('No hay una evaluación');
  });

  it('descarta solicitudes anteriores al cambiar de evaluación', () => {
    const anterior = new Subject<{ id: number; attachment_name: string }[]>();
    service.getDocumentosAsociados.and.returnValues(
      anterior,
      of([{ id: 2, attachment_name: 'actual.pdf' }])
    );
    const fixture = TestBed.createComponent(DocumentosEvaluacion);
    fixture.componentRef.setInput('evaluacionGuid', 'anterior');
    fixture.detectChanges();
    fixture.componentRef.setInput('evaluacionGuid', 'actual');
    fixture.detectChanges();
    anterior.next([{ id: 1, attachment_name: 'anterior.pdf' }]);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('actual.pdf');
    expect(fixture.nativeElement.textContent).not.toContain('anterior.pdf');
  });

  it('informa si el navegador bloquea el PDF o falla la descarga del archivo', () => {
    service.getDocumentosAsociados.and.returnValue(
      of([{ id: 1, attachment_name: 'evaluacion.pdf' }])
    );
    service.obtenerArchivoAsociado.and.returnValue(throwError(() => new Error('Error')));
    const abrir = spyOn(window, 'open').and.returnValue(null);
    const fixture = TestBed.createComponent(DocumentosEvaluacion);
    fixture.componentRef.setInput('evaluacionGuid', 'evaluacion');
    fixture.detectChanges();
    fixture.componentInstance.ver({ id: 1, attachment_name: 'evaluacion.pdf' });
    expect(snackBar.open).toHaveBeenCalledWith('El navegador bloqueó la ventana del PDF', '', {
      duration: 3000,
    });
    expect(service.obtenerArchivoAsociado).not.toHaveBeenCalled();

    const ventana = jasmine.createSpyObj<Window>('ventana', ['close']);
    abrir.and.returnValue(ventana);
    fixture.componentInstance.ver({ id: 1, attachment_name: 'evaluacion.pdf' });
    expect(service.obtenerArchivoAsociado).toHaveBeenCalledWith('evaluacion', 1);
    expect(ventana.close).toHaveBeenCalled();
    expect(snackBar.open).toHaveBeenCalledWith('No se pudo abrir el PDF', '', { duration: 3000 });
  });
});
