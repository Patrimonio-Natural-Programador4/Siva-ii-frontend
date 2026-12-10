import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { environment } from '@env/environment';

import { EvaluacionCapacidadesService } from './evaluacion-capacidades.service';

describe('EvaluacionCapacidadesService', () => {
  let service: EvaluacionCapacidadesService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(EvaluacionCapacidadesService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('envia FormData a la ruta multipart de creacion sin fijar Content-Type', () => {
    const payload = new FormData();
    payload.append('archivo', new File(['%PDF'], 'archivo.pdf'));
    service.subirDocumentoAsociado('guid', payload).subscribe();
    const request = http.expectOne(
      `${environment.apiUrl2}/evaluaciones-de-capacidades/guid/documento_asociado/archivo`
    );
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toBe(payload);
    expect(request.request.headers.has('Content-Type')).toBeFalse();
    request.flush({ solicitud_exitosa: true });
  });

  it('envia FormData a la ruta multipart de edicion', () => {
    const payload = new FormData();
    payload.append('observations', 'Nuevo');
    service.editarDocumentoAsociado('guid', 8, payload).subscribe();
    const request = http.expectOne(
      `${environment.apiUrl2}/evaluaciones-de-capacidades/guid/documentos/8/archivo`
    );
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toBe(payload);
    request.flush({ solicitud_exitosa: true });
  });
});
