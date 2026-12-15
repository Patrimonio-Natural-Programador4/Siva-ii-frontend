import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { MtxDrawer } from '@ng-matero/extensions/drawer';
import {
  ChangeDetectorRef,
  Component,
  inject,
  OnInit,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import { AsignarResponsable, AsignarResponsableDialogResult, PageHeader } from '@shared';
import {
  AccionAprobacion,
  DialogResult,
} from '@shared/components/accion-aprobacion/accion-aprobacion';
import { AccionesSolicitudAprobacion } from 'src/app/models/acciones-solicitud-aprobacion';
import { EvaluacionCapacidadesModel } from 'src/app/models/evaluacion-capacidades';
import { ResponseRequest } from 'src/app/models/response-request';
import { SolicitudAprobacionHistorial } from 'src/app/models/solicitud-aprobacion-historial';
import { EvaluacionCapacidadesService } from 'src/app/services/evaluacion-capacidades/evaluacion-capacidades.service';
import { MatStepperModule } from '@angular/material/stepper';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { AsignacionResponsableAprobacion } from 'src/app/models/asignacion-responsable-aprobacion';
import { FlujosAprobacionService } from 'src/app/services/flujos-aprobacion.service';
import { DocumentoAsociadoEvaluacionCapacidades } from 'src/app/models/documento-asociado-evaluacion-capacidades';

import { EvaluacionCapacidadesDocumentoAsociado } from 'src/app/routes/acuerdos/evaluacion-capacidades/evaluacion-capacidades-documento-asociado/evaluacion-capacidades-documento-asociado';
import { CheckDocumentsService } from 'src/app/services/evaluacion-capacidades/check-documents/check-documents.service';
import { CheckDocumentsResponseModel } from 'src/app/models/checklist-evaluacion-capacidades';
import { EstadoDocumentosAsociados } from 'src/app/routes/acuerdos/evaluacion-capacidades/estado-documentos-asociados/estado-documentos-asociados/estado-documentos-asociados';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';

@Component({
  selector: 'app-evaluacion-capacidades-flujo-aprobacion',
  imports: [
    PageHeader,
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatStepperModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatDialogModule,
  ],
  templateUrl: './evaluacion-capacidades-flujo-aprobacion.html',
  styleUrl: './evaluacion-capacidades-flujo-aprobacion.scss',
})
export class EvaluacionCapacidadesFlujoAprobacion implements OnInit {
  private readonly router = inject(Router);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly service = inject(EvaluacionCapacidadesService);
  private readonly flujosAprobacionService = inject(FlujosAprobacionService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly dialog = inject(MatDialog);
  private readonly drawer = inject(MtxDrawer);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly tipoSolicitudAprobacion = 'APP_EC';
  private readonly urlActual = this.router.url;
  private readonly checkDocumentsService = inject(CheckDocumentsService);

  isLinear = false;
  isLoadingAprobacion = false;
  isSavingAprobacion = false;
  guidEvaluacion = '';
  isLoading = false;
  urlSharepoint = '';
  isSavingUrl = false;
  habilitarAcciones = false;
  evaluacion: EvaluacionCapacidadesModel = {};
  historialAprobacion: SolicitudAprobacionHistorial[] = [];
  asignacionesResponsable: AsignacionResponsableAprobacion[] = [];
  accionesAprobacion: AccionesSolicitudAprobacion = {};
  displayedColumnsAprobacion = [
    'rol',
    'usuario',
    'fecha_requerimiento',
    'fecha_aprobacion',
    'estado',
    'observaciones',
  ];

  documentosAsociados: DocumentoAsociadoEvaluacionCapacidades[] = [];
  isLoadingDocumentos = false;

  displayedColumnsDocumentos = ['tipo_documento', 'nombre_archivo', 'observaciones', 'acciones'];

  @ViewChild('confirmarEliminarDocumento')
  confirmarEliminarDocumentoTpl!: TemplateRef<any>;

  userId: string | undefined | null;
  private route = inject(ActivatedRoute);
  checkDocs: CheckDocumentsResponseModel = new CheckDocumentsResponseModel();
  documentsRecieved: any = {};

  ngOnInit(): void {
    const guid = this.route.snapshot.paramMap.get('guid');
    if (guid) {
      this.guidEvaluacion = guid;
      this.getEvaluacion();
    } else {
      console.warn('No se encontró el parámetro guid');
      this.snackBar.open('No se recibió el identificador de la evaluación', '', { duration: 3000 });
      this.volver();
    }
  }

  volver(): void {
    this.router.navigate(['/acuerdos/evaluacion-capacidades']);
  }
  get hasHistorialAprobacion(): boolean {
    return this.historialAprobacion.length > 0;
  }

  get habilitarAccionesAprobacion(): boolean {
    return !!this.accionesAprobacion.id_solicitud_aprobacion;
  }

  get puedeAsignarResponsable(): boolean {
    return this.asignacionesResponsable.length > 0;
  }

  get hasDocumentos(): boolean {
    return this.documentosAsociados.length > 0;
  }

  abrirModalAsignarResponsable(): void {
    if (!this.puedeAsignarResponsable) {
      return;
    }

    const dialogRef = this.dialog.open(AsignarResponsable, {
      width: '520px',
      disableClose: true,
      data: { asignaciones: this.asignacionesResponsable },
    });

    dialogRef.afterClosed().subscribe((result: AsignarResponsableDialogResult | undefined) => {
      if (!result) {
        return;
      }

      this.isSavingAprobacion = true;
      this.flujosAprobacionService.asignarResponsable(result).subscribe({
        next: response => {
          this.isSavingAprobacion = false;
          if (!response.solicitud_exitosa) {
            this.snackBar.open(response.mensaje || 'No se pudo asignar el responsable', '', {
              duration: 3000,
            });
            return;
          }

          this.snackBar.open(response.mensaje || 'Responsable asignado', '', { duration: 3000 });
          this.router.navigate(['/acuerdos/evaluacion-capacidades']);
        },
        error: () => {
          this.isSavingAprobacion = false;
          this.snackBar.open('Error al asignar el responsable', '', { duration: 3000 });
        },
      });
    });
  }

  private getEvaluacion(): void {
    this.isLoading = true;
    this.service.getPorGuid(this.guidEvaluacion).subscribe({
      next: data => {
        console.log('1. DATA RECIBIDA:', data);
        this.evaluacion = data;
        this.urlSharepoint = data.url_sharepoint_ec ?? '';
        console.log('2. EVALUACION ASIGNADA:', this.evaluacion, 'guid:', this.evaluacion.guid);
        if (this.evaluacion.id) {
          this.getHistorialAprobacion(this.evaluacion.id);
        }
        this.getValidacionAccionesAprobacion();
        this.getDocumentosAsociados();
        this.isLoading = false;
        console.log('3. isLoading:', this.isLoading);
      },
      error: err => {
        console.error('ERROR COMPLETO:', err);
        console.log('status:', err?.status);
        console.log('statusText:', err?.statusText);
        console.log('message:', err?.message);
        console.log('name:', err?.name);
        console.log('error.error (body):', err?.error);
        console.log('url:', err?.url);
        this.snackBar.open('Error al cargar la evaluación', '', { duration: 3000 });
        this.isLoading = false;
      },
    });
  }
  private getHistorialAprobacion(idEvaluacion: number): void {
    this.service.getHistorialAprobacion(idEvaluacion).subscribe({
      next: data => (this.historialAprobacion = data ?? []),
      error: () => (this.historialAprobacion = []),
    });
  }
  private getValidacionAccionesAprobacion(): void {
    this.service.getValidacionAccionesAprobacion(this.guidEvaluacion).subscribe({
      next: response => {
        //console.log('A. validación:', response);
        if (!response.solicitud_exitosa || !response.mensaje) {
          this.accionesAprobacion = {};
          this.asignacionesResponsable = [];
          return;
        }
        this.habilitarAcciones = response.solicitud_exitosa;
        const acciones = JSON.parse(response.mensaje);
        //console.log('B. approval_request_id:', this.evaluacion.approval_request_id);
        this.accionesAprobacion = {
          ...acciones,
          id_solicitud_aprobacion: this.evaluacion.approval_request_id,
        };

        console.log('C. accionesAprobacion:', this.accionesAprobacion);
        console.log('D. asignacionesResponsable:', response);
        this.cargarAsignacionesResponsable(this.evaluacion.approval_request_id);
      },
      error: err => {
        //console.error('A. error validación:', err);
        this.accionesAprobacion = {};
        this.asignacionesResponsable = [];
      },
    });
  }

  private getCheckDocumets(abrirModal = false, guid: string) {
    this.checkDocumentsService.getCheckDocuments(guid).subscribe({
      next: data => {
        this.documentsRecieved = JSON.parse(data.mensaje ?? '{}');
        console.table(this.documentosConColor);

        if (abrirModal) {
          this.dialog.open(EstadoDocumentosAsociados, {
            width: '520px',

            position: { right: '0', top: '0' },
            panelClass: 'dialog-derecha',
            data: this.documentosConColor,
          });
        }
      },
      error: err => {
        console.error('Error en getCheckDocuments:', err);
      },
    });
  }

  get documentosConColor() {
    const docs = this.documentsRecieved?.documentos ?? [];
    const evaluados = new Set(
      (this.documentsRecieved?.documentos_evaluacion ?? []).map((e: any) => e.document_type_id)
    );

    return docs.map((d: any) => ({
      ...d,
      color: evaluados.has(d.id) ? 'green' : 'red',
    }));
  }

  reviewDcos() {
    this.getCheckDocumets(true, this.guidEvaluacion);
  }

  private cargarAsignacionesResponsable(approvalRequestId: number | undefined): void {
    if (!approvalRequestId) {
      //console.warn('C. sin approvalRequestId, no se consultan asignaciones');
      this.asignacionesResponsable = [];
      return;
    }
    this.flujosAprobacionService.getAsignacionesResponsable(approvalRequestId).subscribe({
      next: asignaciones => {
        // console.log('D. asignaciones:', asignaciones);
        this.asignacionesResponsable = asignaciones ?? [];
      },
      error: err => {
        console.error('D. error asignaciones:', err);
        this.asignacionesResponsable = [];
      },
    });
  }

  abrirModalAccion(tipoAccion: 'APROBAR' | 'AJUSTAR'): void {
    const titulo = tipoAccion === 'APROBAR' ? 'Aprobar evaluación' : 'Solicitar ajustes';

    const dialogRef = this.dialog.open(AccionAprobacion, {
      width: '520px',
      disableClose: true,
      data: {
        titulo,
        tipoAccion,
        comentarios: this.accionesAprobacion.comentarios || '',
        roles_disponibles_asignar: this.accionesAprobacion.roles_disponibles_asignar,
        roles_asignados: this.accionesAprobacion.roles_asignados,
      },
    });
    dialogRef.componentInstance.usuarios_disponibles =
      this.accionesAprobacion.usuarios_disponibles_ajustes || [];
    dialogRef.afterClosed().subscribe((result: DialogResult | undefined) => {
      if (!result) return;
      this.accionesAprobacion.comentarios = result.comentarios;
      if (result.roles_asignados !== undefined) {
        this.accionesAprobacion.roles_asignados = result.roles_asignados;
      }
      if (tipoAccion === 'AJUSTAR') {
        this.accionesAprobacion.id_usuario_ajuste = result.id_usuario_ajuste;
        this.accionesAprobacion.id_rol_aprobacion_ajuste = result.id_rol_aprobacion_ajuste;
      }
      this.ejecutarAccion(result.tipoAccion);
    });
  }
  private ejecutarAccion(tipoAccion: string): void {
    this.isLoading = true;
    console.log('ejecutar', this.urlActual);
    // const payload = {
    //   id_solicitud_aprobacion: this.accionesAprobacion.id_solicitud_aprobacion,
    //   comentarios: this.accionesAprobacion.comentarios,
    //   tipo_accion: tipoAccion,
    //   tipo_solicitud: 'APP_EC',
    //   orden_actual: this.accionesAprobacion.orden_actual,
    //   id_usuario_ajuste: this.accionesAprobacion.id_usuario_ajuste ?? null,
    //   id_rol_aprobacion_ajuste: this.accionesAprobacion.id_rol_aprobacion_ajuste ?? null,
    // };

    this.accionesAprobacion.tipo_accion = tipoAccion;
    this.accionesAprobacion.tipo_solicitud = this.tipoSolicitudAprobacion;
    this.accionesAprobacion.evaluacion_capacidades = this.evaluacion;

    if (tipoAccion !== 'AJUSTAR') {
      this.accionesAprobacion.id_usuario_ajuste = undefined;
      this.accionesAprobacion.id_rol_aprobacion_ajuste = undefined;
    }

    this.service.accionSolicitudAprobacion(this.guidEvaluacion, this.accionesAprobacion).subscribe({
      next: (response: ResponseRequest) => {
        this.isLoading = false;
        if (response.solicitud_exitosa) {
          this.snackBar.open('Información guardada correctamente', '', { duration: 3000 });
          this.accionesAprobacion = {};
          this.getHistorialAprobacion(this.evaluacion.id!);
          this.getValidacionAccionesAprobacion();
          // this.router.navigateByUrl(this.urlActual);
          this.router.navigate(['/acuerdos/evaluacion-capacidades']);
        } else {
          this.snackBar.open(response.mensaje || 'La operación no fue exitosa', '', {
            duration: 3000,
          });
        }
      },
      error: () => {
        this.isLoading = false;
        this.snackBar.open('Error al procesar la solicitud', '', { duration: 3000 });
      },
    });
  }

  guardarUrlSharepoint(): void {
    const url = this.urlSharepoint.trim();
    if (url && !/^https?:\/\/.+/i.test(url)) {
      this.snackBar.open('La URL debe empezar por http:// o https://', '', { duration: 3000 });
      return;
    }
    this.isSavingUrl = true;
    this.service.actualizarUrlSharepoint(this.guidEvaluacion, url || null).subscribe({
      next: (response: ResponseRequest) => {
        this.isSavingUrl = false;
        if (response.solicitud_exitosa) {
          this.evaluacion.url_sharepoint_ec = url || null;
          this.snackBar.open('URL guardada correctamente', '', { duration: 3000 });
        } else {
          this.snackBar.open(response.mensaje || 'No se pudo guardar la URL', '', {
            duration: 3000,
          });
        }
        this.cdr.markForCheck();
      },
      error: () => {
        this.isSavingUrl = false;
        this.snackBar.open('Error al guardar la URL', '', { duration: 3000 });
      },
    });
  }

  private getDocumentosAsociados() {
    this.isLoadingDocumentos = true;
    this.service.getDocumentosAsociados(this.guidEvaluacion).subscribe({
      next: data => {
        this.documentosAsociados = data ?? [];
        this.isLoadingDocumentos = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.documentosAsociados = [];
        this.isLoadingDocumentos = false;
        this.cdr.markForCheck();
      },
    });
  }

  esPdf(nombreArchivo?: string | null): boolean {
    return /\.pdf$/i.test(nombreArchivo ?? '');
  }

  verDocumento(documento: DocumentoAsociadoEvaluacionCapacidades): void {
    if (!documento.id) return;

    const ventana = window.open('', '_blank');
    this.service.obtenerArchivoAsociado(this.guidEvaluacion, documento.id).subscribe({
      next: blob => {
        const pdf = new Blob([blob], { type: 'application/pdf' });
        const url = URL.createObjectURL(pdf);

        if (ventana) {
          ventana.location.href = url;
        } else {
          window.open(url, '_blank');
        }
        setTimeout(() => URL.revokeObjectURL(url), 60000);
      },
      error: () => {
        ventana?.close();
        this.snackBar.open('No se pudo abrir el PDF', '', { duration: 3000 });
      },
    });
  }

  descargarDocumento(documento: DocumentoAsociadoEvaluacionCapacidades): void {
    this.service.obtenerArchivoAsociado(this.guidEvaluacion, documento.id!, true).subscribe({
      next: blob => {
        const url = URL.createObjectURL(blob);
        const enlace = document.createElement('a');
        enlace.href = url;
        enlace.download = documento.attachment_name || 'documento';
        enlace.click();
        URL.revokeObjectURL(url);
      },
      error: () => this.snackBar.open('No se pudo descargar el documento', '', { duration: 3000 }),
    });
  }

  abrirModalDocumentos(): void {
    if (!this.guidEvaluacion) return;
    const drawerRef = this.drawer.open(EvaluacionCapacidadesDocumentoAsociado, {
      position: 'right',
      width: '45%',
    });
    drawerRef.instance.guidEvaluacion = this.guidEvaluacion;
    drawerRef.instance.documentoAgregado$.subscribe(() => {
      this.getDocumentosAsociados();
    });
  }

  editarDocumento(documento: DocumentoAsociadoEvaluacionCapacidades): void {
    console.log('DOC', documento);

    if (!this.guidEvaluacion) return;
    const drawerRef = this.drawer.open(EvaluacionCapacidadesDocumentoAsociado, {
      position: 'right',
      width: '45%',
    });
    drawerRef.instance.guidEvaluacion = this.guidEvaluacion;
    drawerRef.instance.documentoEditar = documento;
    drawerRef.instance.documentoAgregado$.subscribe(() => {
      this.getDocumentosAsociados();
    });
  }

  eliminarDocumento(documento: DocumentoAsociadoEvaluacionCapacidades): void {
    if (!documento.id) return;

    this.dialog
      .open(this.confirmarEliminarDocumentoTpl, { data: documento, width: '420px' })
      .afterClosed()
      .subscribe((confirmado: boolean) => {
        if (!confirmado) return;

        this.service.eliminarDocumentoAsociado(documento.id!).subscribe({
          next: (response: ResponseRequest) => {
            if (response.solicitud_exitosa) {
              this.snackBar.open('Documento eliminado correctamente', '', {
                duration: 3000,
                panelClass: ['snack-centrado'],
              });
              this.getDocumentosAsociados();
            } else {
              this.snackBar.open(response.mensaje || 'No se pudo eliminar el documento', '', {
                duration: 3000,
              });
            }
          },
          error: () => this.snackBar.open('Error al eliminar el documento', '', { duration: 3000 }),
        });
      });
  }
}
