import { DocumentoAsociadoEvaluacionCapacidadesCreate } from './../../models/documento-asociado-evaluacion-capacidades';
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@env/environment';

import {
  AccionSolicitudAprobacionCapacidad,
  EvaluacionCapacidadesModel,
  EvaluacionCapacidadListSP,
  MaxNumber,
} from 'src/app/models/evaluacion-capacidades';
import { ResponseRequest } from 'src/app/models/response-request';
import { SolicitudAprobacionHistorial } from 'src/app/models/solicitud-aprobacion-historial';
import { AccionesSolicitudAprobacion } from 'src/app/models/acciones-solicitud-aprobacion';
import { DocumentoAsociadoEvaluacionCapacidades } from 'src/app/models/documento-asociado-evaluacion-capacidades';
import { UsuarioAsignableAprobacion } from 'src/app/models/asignacion-responsable-aprobacion';

export interface RevisoresInicio {
  asigna_revisor: boolean;
  paso_id?: number;
  usuarios: UsuarioAsignableAprobacion[];
}

@Injectable({ providedIn: 'root' })
export class EvaluacionCapacidadesService {
  private apiUrl = `${environment.apiUrl2}/evaluaciones-de-capacidades`;
  private http = inject(HttpClient);
  private readonly tipoSolicitud = 'APP_EC';

  getEvaCapacidades(): Observable<EvaluacionCapacidadesModel[]> {
    return this.http.get<EvaluacionCapacidadesModel[]>(this.apiUrl);
  }
  getEvaCapacidadesById(id: number): Observable<EvaluacionCapacidadesModel> {
    return this.http.get<EvaluacionCapacidadesModel>(`${this.apiUrl}/${id}`);
  }

  saveEvaCapacidades(evCap: EvaluacionCapacidadesModel): Observable<ResponseRequest> {
    console.log('evcapacidades', evCap);
    try {
      return this.http.post<ResponseRequest>(this.apiUrl, evCap);
    } catch (error) {
      console.log('Error en saveTipoDocAcuerdos', error);
      return this.http.post<ResponseRequest>(this.apiUrl, evCap);
    }
  }

  updateEvaCapacidades(
    guid: string,
    evCap: EvaluacionCapacidadesModel
  ): Observable<ResponseRequest> {
    return this.http.put<ResponseRequest>(`${this.apiUrl}/${guid}`, evCap);
  }

  getListado(
    page = 1,
    idEstado: number[] = [-1],
    filtro = '',
    programa: number | null = null
  ): Observable<EvaluacionCapacidadListSP[]> {
    let params = new HttpParams().set('page', page.toString()).set('filtro', filtro ?? '');
    (idEstado.length ? idEstado : [-1]).forEach(id => {
      params = params.append('estado', id.toString());
    });
    if (programa !== null) {
      params = params.set('programa', programa.toString());
    }
    return this.http.get<EvaluacionCapacidadListSP[]>(`${this.apiUrl}/filtro`, { params });
  }

  getCodigoNumeroMayor(): Observable<MaxNumber> {
    return this.http.get<MaxNumber>(`${this.apiUrl}/codigo_numero_mayor`);
  }

  getRevisoresInicio(programId: number, pillarId: number): Observable<RevisoresInicio> {
    const params = new HttpParams().set('program_id', programId).set('pillar_id', pillarId);
    return this.http.get<RevisoresInicio>(`${this.apiUrl}/revisores-inicio`, { params });
  }

  getPorGuid(guid: string): Observable<EvaluacionCapacidadesModel> {
    return this.http.get<EvaluacionCapacidadesModel>(`${this.apiUrl}/${guid}/detalle`);
  }

  getDocumentosAsociados(guid: string): Observable<DocumentoAsociadoEvaluacionCapacidades[]> {
    return this.http.get<DocumentoAsociadoEvaluacionCapacidades[]>(
      `${this.apiUrl}/${guid}/documentos_asociados`
    );
  }

  subirDocumentoAsociado(guid: string, payload: FormData): Observable<ResponseRequest> {
    return this.http.post<ResponseRequest>(
      `${this.apiUrl}/${guid}/documento_asociado/archivo`,
      payload
    );
  }

  editarDocumentoAsociado(
    guid: string,
    id: number,
    payload: FormData
  ): Observable<ResponseRequest> {
    return this.http.put<ResponseRequest>(
      `${this.apiUrl}/${guid}/documentos/${id}/archivo`,
      payload
    );
  }

  obtenerArchivoAsociado(guid: string, attachmentId: number, descargar = false): Observable<Blob> {
    const params = new HttpParams().set('descargar', String(descargar)).set('t', Date.now());
    return this.http.get(`${this.apiUrl}/${guid}/archivo/${attachmentId}`, {
      params,
      responseType: 'blob',
    });
  }

  getHistorialAprobacion(idEvaluacion: number): Observable<SolicitudAprobacionHistorial[]> {
    const params = new HttpParams()
      .set('guid', String(idEvaluacion))
      .set('tipo_solicitud', this.tipoSolicitud);
    return this.http.get<SolicitudAprobacionHistorial[]>(
      `${environment.apiUrl2}/solicitudes-aprobacion/historial_aprobacion`,
      { params }
    );
  }

  getValidacionAccionesAprobacion(guid: string): Observable<ResponseRequest> {
    return this.http.get<ResponseRequest>(`${this.apiUrl}/${guid}/validar_acciones_aprobacion`);
  }

  accionSolicitudAprobacion(
    guid: string,
    accion: AccionesSolicitudAprobacion
  ): Observable<ResponseRequest> {
    return this.http.post<ResponseRequest>(
      `${this.apiUrl}/${guid}/accion_solicitud_aprobacion`,
      accion
    );
  }

  getEvaluacionCapacidadesFiltro(
    page = 1,
    id_estado: number[] = [-1],
    filtro: string,
    programa: number[] = []
  ): Observable<EvaluacionCapacidadesModel[]> {
    let params = new HttpParams().set('page', page.toString()).set('filtro', filtro ?? '');
    console.log(`page ${page}, id_estado ${id_estado} , filtro ${filtro} , programa ${programa} `);

    if (!id_estado || id_estado.length === 0) {
      id_estado = [-1];
    }

    id_estado.forEach(id => {
      params = params.append('estado', id.toString());
    });
    if (programa && programa.length > 0) {
      programa.forEach(id => {
        params = params.append('programa', id.toString());
      });
    }

    return this.http.get<EvaluacionCapacidadesModel[]>(`${this.apiUrl}/filtro-test`, {
      params,
    });
  }

  actualizarUrlSharepoint(guid: string, url: string | null): Observable<ResponseRequest> {
    return this.http.patch<ResponseRequest>(`${this.apiUrl}/${guid}/url-sharepoint`, {
      url_sharepoint_ec: url,
    });
  }

  actualizarDocumento(guid: string, idDocumento: number, payload: any) {
    return this.http.put<any>(
      `${this.apiUrl}/evaluaciones-de-capacidades/${guid}/documentos/${idDocumento}`,
      payload
    );
  }

  eliminarDocumentoAsociado(idDocumento: number): Observable<ResponseRequest> {
    return this.http.delete<ResponseRequest>(`${this.apiUrl}/documentos_asociados/${idDocumento}`);
  }
}
