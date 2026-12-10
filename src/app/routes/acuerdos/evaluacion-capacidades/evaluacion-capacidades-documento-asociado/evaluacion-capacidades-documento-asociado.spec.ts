import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MtxDrawerRef } from '@ng-matero/extensions/drawer';
import { NEVER, of } from 'rxjs';
import { EvaluacionCapacidadesService } from 'src/app/services/evaluacion-capacidades/evaluacion-capacidades.service';
import { TiposDocumentoAcuerdosService } from 'src/app/services/aprobacion-documentos/tipos-documento-acuerdos.service';

import { EvaluacionCapacidadesDocumentoAsociado } from './evaluacion-capacidades-documento-asociado';

describe('EvaluacionCapacidadesDocumentoAsociado', () => {
  let component: EvaluacionCapacidadesDocumentoAsociado;
  let fixture: ComponentFixture<EvaluacionCapacidadesDocumentoAsociado>;
  let service: jasmine.SpyObj<EvaluacionCapacidadesService>;
  let snackBar: jasmine.SpyObj<MatSnackBar>;

  beforeEach(async () => {
    service = jasmine.createSpyObj('EvaluacionCapacidadesService', [
      'subirDocumentoAsociado',
      'editarDocumentoAsociado',
    ]);
    service.subirDocumentoAsociado.and.returnValue(NEVER);
    service.editarDocumentoAsociado.and.returnValue(NEVER);
    snackBar = jasmine.createSpyObj('MatSnackBar', ['open']);
    await TestBed.configureTestingModule({
      imports: [EvaluacionCapacidadesDocumentoAsociado],
      providers: [
        { provide: EvaluacionCapacidadesService, useValue: service },
        { provide: MatSnackBar, useValue: snackBar },
        { provide: MtxDrawerRef, useValue: { dismiss: jasmine.createSpy('dismiss') } },
        {
          provide: TiposDocumentoAcuerdosService,
          useValue: { getTipoDocAcuerdos: () => of([]) },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(EvaluacionCapacidadesDocumentoAsociado);
    component = fixture.componentInstance;
    component.guidEvaluacion = 'evaluacion-prueba';
    fixture.detectChanges();
  });

  function seleccionar(nombre: string, size?: number): File {
    const archivo = new File(['contenido'], nombre);
    if (size !== undefined) {
      Object.defineProperty(archivo, 'size', { value: size });
    }
    const input = document.createElement('input');
    input.type = 'file';
    const transferencia = new DataTransfer();
    transferencia.items.add(archivo);
    input.files = transferencia.files;
    const evento = new Event('change');
    Object.defineProperty(evento, 'target', { value: input });
    component.onFileSelected(evento);
    return archivo;
  }

  it('acepta los cinco formatos sin distinguir mayusculas', () => {
    for (const extension of ['pdf', 'xlsx', 'JPG', 'png', 'bmp']) {
      const archivo = seleccionar(`documento.${extension}`);
      expect(component.selectedFile).toBe(archivo);
    }
  });

  it('acepta exactamente 2 GB y rechaza un byte adicional sin conservar la seleccion anterior', () => {
    const archivo = seleccionar('documento.pdf', 2 * 1024 ** 3);
    expect(component.selectedFile).toBe(archivo);
    seleccionar('grande.pdf', 2 * 1024 ** 3 + 1);
    expect(component.selectedFile).toBeNull();
    expect(component.fileName).toBe('');
    expect(snackBar.open).toHaveBeenCalled();
  });

  it('rechaza extensiones no permitidas y nombres sin extension', () => {
    for (const nombre of ['documento.exe', 'documento', 'documento.pdf.exe']) {
      seleccionar(nombre);
      expect(component.selectedFile).toBeNull();
    }
  });

  it('envia el archivo original como multipart al crear', () => {
    component.form.setValue({ documents_types_agreements_id: 3, observations: 'Soporte' });
    const archivo = seleccionar('documento.xlsx');
    component.guardar();
    const [guid, payload] = service.subirDocumentoAsociado.calls.mostRecent().args;
    expect(guid).toBe('evaluacion-prueba');
    expect(payload.get('archivo')).toEqual(archivo);
    expect(payload.get('documents_types_agreements_id')).toBe('3');
    expect(payload.get('observations')).toBe('Soporte');
    expect(payload.has('base64_data')).toBeFalse();
  });

  it('no crea un documento sin archivo', () => {
    component.form.setValue({ documents_types_agreements_id: 3, observations: 'Soporte' });
    component.guardar();
    expect(service.subirDocumentoAsociado).not.toHaveBeenCalled();
    expect(snackBar.open).toHaveBeenCalled();
  });

  it('permite editar observaciones sin reemplazar el archivo y conserva el tipo deshabilitado', () => {
    component.documentoEditar = { id: 8, documents_types_agreements_id: 3, observations: 'Nuevo' };
    component.guardar();
    const [guid, id, payload] = service.editarDocumentoAsociado.calls.mostRecent().args;
    expect(guid).toBe('evaluacion-prueba');
    expect(id).toBe(8);
    expect(payload.get('documents_types_agreements_id')).toBe('3');
    expect(payload.has('archivo')).toBeFalse();
  });
});
