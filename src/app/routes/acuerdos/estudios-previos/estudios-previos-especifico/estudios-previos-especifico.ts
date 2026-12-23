import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { PageHeader } from '@shared';
import { TitleCasePipe } from '@angular/common';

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
import { ImplementersService } from 'src/app/services/implementers/implementers.service';
import { PersonsService } from 'src/app/services/personas.service';
import { CapacityAssessmentStateService } from 'src/app/services/CapacityAssessmentsStates.service';
import { CapacityAssessmentStateModel } from 'src/app/models/estado-evaluacion-capacidades';
import { PreviousStudiesModel } from 'src/app/models/estudios-previos';
import { AcuerdoModel } from 'src/app/models/acuerdos';
import { ImplementerModel } from 'src/app/models/implementers';
import { PersonModel } from 'src/app/models/personas';
import { Programs } from 'src/app/models/programs';
import { AgreementsService } from 'src/app/services/agreements/agreements';
import { ProgramsService } from 'src/app/services/programs.service';
import { environment } from '@env/environment';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TipoAcuerdoModel } from 'src/app/models/tipos-acuerdos';
import { AgreementTypes } from 'src/app/services/agreement-types/agreement-types';
import { ModalitiesService } from 'src/app/services/modalidades.service';
import { ModalidadModel } from 'src/app/models/modalidades';
import { NgSelectModule } from '@ng-select/ng-select';
import { AcuerdoListModel } from 'src/app/models/acuerdos';
import { takeUntil } from 'rxjs';
import { Fuentes } from '../../fuentes/fuentes';
import { AporteFpn } from 'src/app/models/fuentes';
import { AportesEi } from '../../aportes-ei/aportes-ei';
import { EjecucionAportes } from '../../ejecucion-aportes/ejecucion-aportes';
import { errorEjecucion } from 'src/app/models/ejecucion-aportes';
import { HttpErrorResponse } from '@angular/common/http';
import { SeccionesEstudio } from '../secciones-estudio';
import { SeccionDetalleEstudio } from '../seccion-detalle-estudio';
import { EstudiosPreviosRiesgosTabla } from '../estudios-previos-riesgos/estudios-previos-riesgos-tabla/estudios-previos-riesgos-tabla';
import { DocumentosEvaluacion } from '../documentos-evaluacion/documentos-evaluacion';
import { RegionModel } from './../../../../models/regions';
import { regionsService } from 'src/app/services/regions.service';
import { EstudiosPreviosNucleos } from '../estudios-previos-nucleos/estudios-previos-nucleos';

@Component({
  selector: 'app-estudios-previos-especifico',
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
    MatTooltipModule,
    TitleCasePipe,
    NgSelectModule,
    AportesEi,
    EjecucionAportes,
    SeccionDetalleEstudio,
    EstudiosPreviosRiesgosTabla,
    DocumentosEvaluacion,
    EstudiosPreviosNucleos,
  ],
  templateUrl: './estudios-previos-especifico.html',
  styleUrl: './estudios-previos-especifico.scss',
})
export class EstudiosPreviosEspecifico extends SeccionesEstudio implements OnInit {
  private readonly router = inject(Router);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly service = inject(EvaluacionCapacidadesService);
  private readonly ImplementersService = inject(ImplementersService);
  private readonly PersonsService = inject(PersonsService);
  private readonly CapacityAssessmentStateService = inject(CapacityAssessmentStateService);
  private readonly EvaluacionCapacidadesService = inject(EvaluacionCapacidadesService);
  private readonly ProgramsService = inject(ProgramsService);
  private readonly dialog = inject(MatDialog);
  private readonly tipoSolicitudAprobacion = 'APP_EC';
  private readonly urlActual = this.router.url;
  private readonly AgreementsService = inject(AgreementsService);
  private readonly AgreementTypesService = inject(AgreementTypes);
  private readonly ModalitiesService = inject(ModalitiesService);
  private readonly regionsService = inject(regionsService);

  // Formulario
  accion = 'Nuevo';
  idEstPrevios: number | null = null;
  implementers: ImplementerModel[] = [];
  persons: PersonModel[] = [];
  states: CapacityAssessmentStateModel[] = [];
  capacity: EvaluacionCapacidadesModel[] = [];
  programs: Programs[] = [];
  agrement_types: TipoAcuerdoModel[] = [];
  modalities: ModalidadModel[] = [];
  Agrementss: AcuerdoListModel[] = [];
  aportesFpn: AporteFpn[] = [];
  regions: RegionModel[] = []; // DEPTO
  municipalities: RegionModel[] = []; // MUNICIPIO

  depto_id: number | null | undefined;
  readonly columnasAportes = ['pid', 'pilar', 'actividad', 'nombre', 'aporte', 'acciones'];

  get totalAportesFpn(): number {
    return this.aportesFpn.reduce((total, aporte) => total + aporte.complementary_value, 0);
  }

  abrirFuentes(): void {
    const ref = this.drawer.open(Fuentes, { position: 'right', width: 'min(900px, 95vw)' });
    ref.instance.agregar.pipe(takeUntil(ref.afterDismissed())).subscribe(aporte => {
      if (this.agregarAporteFpn(aporte)) ref.dismiss();
    });
    ref.instance.cerrar.pipe(takeUntil(ref.afterDismissed())).subscribe(() => ref.dismiss());
  }

  agregarAporteFpn(aporte: AporteFpn): boolean {
    if (this.aportesFpn.some(item => item.adquisition_id === aporte.adquisition_id)) {
      this.snackBar.open('Esta adquisición ya tiene un aporte FPN agregado', 'Cerrar', {
        duration: 4000,
      });
      return false;
    }
    this.aportesFpn = [...this.aportesFpn, aporte];
    this.cdr.markForCheck();
    return true;
  }

  quitarAporteFpn(aporte: AporteFpn): void {
    this.aportesFpn = this.aportesFpn.filter(item => item !== aporte);
  }

  estuPreviosData: PreviousStudiesModel = new PreviousStudiesModel({
    id: 0,
    precedents: '',
    justification: '',
    scope: '',
    overall_objective: '',
    term: '',
    obligations: '',
    supervisor: '',
    // user_session: 0,
    // create_date: '',
    total_value: 0,
    contributions_ei: 0,
    total_value_executes_fpn: 0,
    total_value_executes_ei: 0,
    capacity_assessments_states_id: 0,
    implementer_id: 0,
    //persons_id: 0,
    capacity_assessment_id: 0,
    contributions_fpn: 0,
    estimated_term: '',
    program_id: 0,
    modality_id: null,
    agreement_type_id: null,
    framework_agreement_id: null,
    objetivos: [],
    desembolsos: [],
    department: '',
    municipality: '',
    village: '',
    have_aatis: false,
    aatis: '',
    councils: '',
    resguardo: '',
    region_id: null,
    municipio_id: null,
  });
  /************************************************ */

  isLinear = false;
  isLoadingAprobacion = false;
  isSavingAprobacion = false;
  guidEvaluacion = '';
  isLoading = false;
  isSavingEstudio = false;
  habilitarAcciones = false;
  evaluacion: EvaluacionCapacidadesModel = {};
  historialAprobacion: SolicitudAprobacionHistorial[] = [];
  accionesAprobacion: AccionesSolicitudAprobacion = {};
  displayedColumnsAprobacion = [
    'rol',
    'usuario',
    'fecha_requerimiento',
    'fecha_aprobacion',
    'estado',
    'observaciones',
  ];

  userId: string | undefined | null;
  private route = inject(ActivatedRoute);

  /***************************formulario*********************/
  responseRequest: ResponseRequest = new ResponseRequest({
    mensaje: '',
    identity: undefined,
    solicitud_exitosa: false,
  });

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

    /***************************formulario*********************/

    const idParam = this.activatedRoute.snapshot.params['id'];
    this.idEstPrevios = idParam ? Number(idParam) : null;
    this.accion = this.idEstPrevios ? 'Editar' : 'Nuevo';
    this.listarImplementers();
    this.listarAgreementss();
    this.listarPersons();
    this.listarStates();
    this.listarCapacity();
    this.listarPrograms();
    this.listarTposAcuerdo();
    this.listarModalidades();
    this.listarEstadosDesembolso();
    this.listar_departments();

    if (this.idEstPrevios) {
      this.EstudiosPreviosService.getEstPreviosById(this.idEstPrevios).subscribe({
        next: data => {
          this.estuPreviosData = new PreviousStudiesModel(data);
          this.aportesFpn = data.aportes_fpn ?? [];
          console.log('data_estudios_previos', this.estuPreviosData);
          this.sincronizar();
        },
        error: () => {
          this.snackBar.open('Error al cargar el estudios previos', '', {
            duration: 3000,
          });
        },
      });
    }
  }

  volver(): void {
    this.router.navigate(['/acuerdos/evaluacion-capacidades']);
  }
  get hasHistorialAprobacion(): boolean {
    return this.historialAprobacion.length > 0;
  }

  private getEvaluacion(): void {
    this.isLoading = true;
    this.service.getPorGuid(this.guidEvaluacion).subscribe({
      next: data => {
        console.log('1. DATA RECIBIDA:', data);
        this.evaluacion = data;

        console.log('2. EVALUACION ASIGNADA:', this.evaluacion, 'guid:', this.evaluacion.guid);
        if (this.evaluacion.id) {
          this.getHistorialAprobacion(this.evaluacion.id);
        }
        this.getValidacionAccionesAprobacion();
        this.isLoading = false;
        this.cdr.markForCheck();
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
        this.cdr.markForCheck();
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
        if (!response.solicitud_exitosa || !response.mensaje) {
          this.accionesAprobacion = {};
          return;
        }
        this.habilitarAcciones = response.solicitud_exitosa;
        const acciones = JSON.parse(response.mensaje);
        this.accionesAprobacion = {
          ...acciones,
          id_solicitud_aprobacion: this.evaluacion.approval_request_id,
        };
      },
      error: () => (this.accionesAprobacion = {}),
    });
  }

  abrirModalAccion(tipoAccion: 'APROBAR' | 'AJUSTAR'): void {
    const titulo = tipoAccion === 'APROBAR' ? 'Aprobar evaluación' : 'Solicitar ajustes';

    const dialogRef = this.dialog.open(AccionAprobacion, {
      width: '520px',
      disableClose: true,
      data: { titulo, tipoAccion, comentarios: this.accionesAprobacion.comentarios || '' },
    });
    dialogRef.componentInstance.usuarios_disponibles =
      this.accionesAprobacion.usuarios_disponibles_ajustes || [];
    dialogRef.afterClosed().subscribe((result: DialogResult | undefined) => {
      if (!result) return;
      this.accionesAprobacion.comentarios = result.comentarios;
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
    this.accionesAprobacion.tipo_accion = tipoAccion;
    this.accionesAprobacion.tipo_solicitud = this.tipoSolicitudAprobacion;
    this.accionesAprobacion.evaluacion_capacidades = this.evaluacion;

    this.service.accionSolicitudAprobacion(this.guidEvaluacion, this.accionesAprobacion).subscribe({
      next: (response: ResponseRequest) => {
        this.isLoading = false;
        if (response.solicitud_exitosa) {
          this.snackBar.open('Información guardada correctamente', '', { duration: 3000 });
          this.router.navigateByUrl(this.urlActual);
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

  /***************************formulario*********************/

  listarImplementers() {
    this.ImplementersService.getImplementers().subscribe({
      next: r => {
        this.implementers = r;
        //console.log(r);
      },
      error: e => {
        console.error(e);
      },
    });
  }

  listarPersons() {
    this.PersonsService.getPersons().subscribe({
      next: r => {
        this.persons = r;
        //console.log(r);
      },
      error: e => {
        console.error(e);
      },
    });
  }

  listarStates() {
    this.CapacityAssessmentStateService.getCapStates().subscribe({
      next: r => {
        this.states = r;
        //console.log(r);
      },
      error: e => {
        console.error(e);
      },
    });
  }

  listarCapacity() {
    this.EvaluacionCapacidadesService.getEvaCapacidades().subscribe({
      next: r => {
        this.capacity = r;
        //console.log(r);
      },
      error: e => {
        console.error(e);
      },
    });
  }

  listarPrograms() {
    this.ProgramsService.getPrograms().subscribe({
      next: r => {
        this.programs = r;
        //console.log(r);
      },
      error: e => {
        console.error(e);
      },
    });
  }

  listarAgreementss() {
    //console.log("ACuerdo aqui");
    this.AgreementsService.getAcuerdosListado().subscribe({
      next: r => {
        this.Agrementss = r;
        console.log(`Acuerdoss :: ${r}`);
      },
      error: e => {
        console.error(e);
      },
    });
  }

  listarTposAcuerdo() {
    this.AgreementTypesService.getagreementTypes().subscribe({
      next: r => {
        this.agrement_types = (r ?? []).filter(t => !!t.is_independent);
        console.log('tipos de acuerdos ', r);
      },
      error: e => {
        console.error(e);
      },
    });
  }

  listarModalidades() {
    this.ModalitiesService.getModalities().subscribe({
      next: r => {
        this.modalities = r;
        console.log('Modalidades ', r);
      },
      error: e => {
        console.error(e);
      },
    });
  }

  listar_departments() {
    this.regionsService.get_departments().subscribe({
      next: r => {
        this.regions = r;
        console.log('departamentos', r);
      },
      error: e => {
        console.error(e);
      },
    });
  }

  listar_municipalities(region_id: number) {
    console.log('region', region_id);

    this.regionsService.get_municipalities(region_id).subscribe({
      next: r => {
        this.municipalities = r;
        console.log('municipios', r);
      },
      error: e => {
        console.error(e);
      },
    });
  }

  guardarEstudiosPrevios(enviarAprobacion = false): void {
    if (this.isSavingEstudio) return;
    const cores = this.estuPreviosData.cores ?? [];
    const coreInvalido = cores.some(
      c => c.porcentages_core == null || c.porcentages_core < 0 || c.porcentages_core > 100
    );
    if (coreInvalido) {
      this.snackBar.open(
        'Cada núcleo seleccionado debe tener un porcentaje entre 0 y 100',
        'Cerrar',
        {
          duration: 5000,
        }
      );
      return;
    }
    if (this.estuPreviosData.ejecucion_aportes !== undefined) {
      const error = errorEjecucion(
        this.aportesFpn,
        this.estuPreviosData.aportes_ei ?? [],
        this.estuPreviosData.ejecucion_aportes
      );
      if (error) {
        this.snackBar.open(error + ' Revise Ejecución de aportes.', 'Cerrar', { duration: 5000 });
        return;
      }
    }

    console.log(`Evaluacion :: ${JSON.stringify(this.evaluacion)}`);

    // Data tarida desde evaluacion de capaciddes
    const {
      id,
      name,
      observation,
      approximate_value,
      guid,
      approval_request_id,
      aproval_request,
      capacity_assessments_state,
      capacity_assessments_states_id,
      codigo,
      create_date,
      document_signature_date,
      end_date,
      implementer,
      implementer_id,
      modalitie,
      modality_id,
      person,
      persons_id,
      pid,
      pid_id,
      policy_approval_date,
      program_id,
      programa,
      start_date,
    } = this.evaluacion;

    // Data que envia   desde el formulario el usuario

    const estudios_previos_data: PreviousStudiesModel = {
      capacity_assessment_id: id,
      precedents: this.estuPreviosData.precedents,
      justification: this.estuPreviosData.justification,
      scope: this.estuPreviosData.scope,
      overall_objective: this.estuPreviosData.overall_objective,
      term: this.estuPreviosData.term,
      obligations: this.estuPreviosData.obligations,
      supervisor: this.estuPreviosData.supervisor,
      total_value: this.estuPreviosData.total_value,
      contributions_ei: this.estuPreviosData.contributions_ei,
      total_value_executes_fpn: this.estuPreviosData.total_value_executes_fpn,
      total_value_executes_ei: this.estuPreviosData.total_value_executes_ei,
      contributions_fpn: this.estuPreviosData.contributions_fpn,
      estimated_term: this.estuPreviosData.estimated_term,
      //persons_id: this.estuPreviosData.persons_id,
      implementer_id,
      program_id,
      agreement_type_id: this.estuPreviosData.agreement_type_id,
      modality_id: this.estuPreviosData.modality_id,
      aportes_ei: this.estuPreviosData.aportes_ei ?? [],
      ejecucion_aportes: this.estuPreviosData.ejecucion_aportes,
      objetivos: this.estuPreviosData.objetivos ?? [],
      desembolsos: this.estuPreviosData.desembolsos ?? [],
      riesgos: this.estuPreviosData.riesgos ?? [],
      aportes_fpn: this.aportesFpn.map(
        ({ adquisition_id, pid_id, activity_id, complementary_value }) => ({
          adquisition_id,
          pid_id,
          activity_id,
          complementary_value,
        })
      ),
      enviar_aprobacion: enviarAprobacion,
      department: this.estuPreviosData.department,
      municipality: this.estuPreviosData.municipality,
      village: this.estuPreviosData.village,
      have_aatis: this.estuPreviosData.have_aatis,
      aatis: this.estuPreviosData.aatis,
      councils: this.estuPreviosData.councils,
      resguardo: this.estuPreviosData.resguardo,
      region_id: this.estuPreviosData.region_id,
      cores: this.estuPreviosData.cores,
      contact_ei: this.estuPreviosData.contact_ei,
      participants_ei: this.estuPreviosData.participants_ei,
      framework_agreement_id: this.esAcuerdoMarco
        ? this.estuPreviosData.framework_agreement_id
        : null,
      hectares: this.estuPreviosData.hectares,
      beneficiaries: this.estuPreviosData.beneficiaries,
    };

    this.isSavingEstudio = true;
    const request$ = this.EstudiosPreviosService.saveEstPrevios(estudios_previos_data); // Data que envia   desde el formulario el usuario

    request$.subscribe({
      next: response => {
        this.isSavingEstudio = false;
        if (response.solicitud_exitosa) {
          this.snackBar.open(response.mensaje ?? 'Operación exitosa', '', { duration: 3000 });

          const acuerdoo: AcuerdoModel = {
            precedents: this.estuPreviosData.precedents,
            justification: this.estuPreviosData.justification,
            scope: this.estuPreviosData.scope,
            value_executes_fpn: this.estuPreviosData.total_value_executes_fpn,
            value_executes_entity: this.estuPreviosData.total_value_executes_ei,
            description: this.estuPreviosData.overall_objective,
            time_limit: this.estuPreviosData.term,
            total_value: this.estuPreviosData.total_value,
            program_id,
            //capacity_assessment_id: id,
            prevou_study_id: response.identity,
            department: this.estuPreviosData.department,
            municipality: this.estuPreviosData.municipality,
            village: this.estuPreviosData.village,
            have_aatis: this.estuPreviosData.have_aatis,
            aatis: this.estuPreviosData.aatis,
            councils: this.estuPreviosData.councils,
            resguard: this.estuPreviosData.resguardo,
            region_id: this.estuPreviosData.region_id,
            hectares: this.estuPreviosData.hectares,
            beneficiaries: this.estuPreviosData.beneficiaries,
          };

          this.router.navigate(['/acuerdos/estudios-previos']);
        } else {
          this.snackBar.open(response.mensaje ?? 'Error al guardar', '', { duration: 4000 });
        }
      },
      error: (error: HttpErrorResponse) => {
        this.isSavingEstudio = false;
        const message = error.error?.mensaje ?? error.error?.detail;
        this.snackBar.open(
          typeof message === 'string' ? message : 'Error al guardar el estudio previo',
          'Cerrar',
          { duration: 5000 }
        );
        this.cdr.markForCheck();
      },
    });
  }

  volver_form(): void {
    this.router.navigate(['/acuerdos/estudios-previos']);
  }

  verPDF(guid: string): void {
    const url = `${environment.apiUrl2}/evaluaciones-de-capacidades/${guid}/pdf_solicitud/documento`;
    window.open(url, '_blank');
    console.log('URL', url);
  }

  soloNumeros(event: Event): void {
    const input = event.target as HTMLInputElement;
    const limpio = input.value.replace(/\D/g, '');
    input.value = limpio;
    this.estuPreviosData.term = limpio;
  }

  get esAcuerdoMarco(): boolean {
    return this.estuPreviosData?.agreement_type_id == 2;
  }

  // cualquier valor del formulario a numeto
  private num(v: unknown): number {
    return Number(v) || 0;
  }
  // comparar montos
  private iguales(a: number, b: number): boolean {
    return Math.round(a * 100) === Math.round(b * 100);
  }

  // id modalidad seleccionada: 1 = Subacuerdo, 2 = Convenio, 3 = Coejecución.
  get modalidad(): number {
    return this.num(this.estuPreviosData.modality_id);
  }

  // aportes FPN como número - contributions_fpn (no confundir con la lista aportesFpn de developp)
  get valorAportesFpn(): number {
    return this.num(this.estuPreviosData.contributions_fpn);
  }

  //Aportes EI - contributions_ei
  get aportesEi(): number {
    return this.num(this.estuPreviosData.contributions_ei);
  }

  // valor total que ejecuta FPN - total_value_executes_fpn
  get ejecutaFpn(): number {
    return this.num(this.estuPreviosData.total_value_executes_fpn);
  }

  // valor total que ejecuta EI- total_value_executes_ei
  get ejecutaEi(): number {
    return this.num(this.estuPreviosData.total_value_executes_ei);
  }

  // valor total del estudio previo -total_value
  get valorTotal(): number {
    return this.num(this.estuPreviosData.total_value);
  }

  // suma aportes
  get sumaAportes(): number {
    return this.valorAportesFpn + this.aportesEi;
  }

  // reglas validacionnnn

  // Regla pra todas las modalidades:

  get errorDistribucionTotal(): boolean {
    return !this.iguales(this.valorTotal, this.sumaAportes);
  }

  // valor total que ejecuta FPN según la modalidad.
  get ejecutaFpnEsperado(): number | null {
    switch (this.modalidad) {
      case 1:
        return this.ejecutaEi - this.valorAportesFpn; // Subacuerdo (= 0)
      case 2:
        return this.valorAportesFpn; // Convenio
      case 3:
        return this.valorAportesFpn - this.ejecutaEi; // Coejecución
      default:
        return null;
    }
  }

  //  valor total que ejecuta EI según la modalidad.
  get ejecutaEiEsperado(): number | null {
    switch (this.modalidad) {
      case 1:
        return this.valorAportesFpn; // Subacuerdo
      case 2:
        return this.ejecutaFpn - this.valorAportesFpn; // Convenio
      default:
        return null;
    }
  }

  //si valor total que ejecuta FPN no coincide con el valor esperado...pone campo en rijo
  get errorEjecucionFpn(): boolean {
    const esperado = this.ejecutaFpnEsperado;
    return esperado !== null && !this.iguales(this.ejecutaFpn, esperado);
  }

  // si Valor total que ejecuta EI no coincide con el valor esperado...Pone el campo en rijo
  get errorEjecucionEi(): boolean {
    const esperado = this.ejecutaEiEsperado;
    return esperado !== null && !this.iguales(this.ejecutaEi, esperado);
  }

  // si hay al menos un error...deshabilita el botón Guardar
  get hayErroresFinancieros(): boolean {
    return this.errorDistribucionTotal || this.errorEjecucionFpn || this.errorEjecucionEi;
  }

  // textos rglas
  get textoReglaEjecucion(): string {
    switch (this.modalidad) {
      case 1:
        return 'Ejecutado EI = Aportes FPN y Ejecutado FPN = Ejecutado EI − Aportes FPN (= 0)';
      case 2:
        return 'Ejecutado FPN = Aportes FPN y Ejecutado EI = Ejecutado FPN − Aportes FPN';
      case 3:
        return 'Ejecutado FPN = Aportes FPN − Ejecutado EI';
      default:
        return '';
    }
  }

  // bloquro campos subacuerdo y convenio
  get bloquearEjecutaFpn(): boolean {
    return this.modalidad === 1 || this.modalidad === 2;
  }

  get bloquearEjecutaEi(): boolean {
    return this.modalidad === 1 || this.modalidad === 2;
  }

  //  llena  campos de ejecución según la modalidad
  sincronizar(): void {
    const d = this.estuPreviosData;
    switch (this.modalidad) {
      case 1: // Subacuerdo
        d.total_value_executes_ei = this.valorAportesFpn;
        d.total_value_executes_fpn = 0;
        break;
      case 2: // Convenio
        d.total_value_executes_fpn = this.valorAportesFpn;
        d.total_value_executes_ei = 0;
        break;
    }
  }

  // guarda el nuevo valor y recalcula los campos automáticos
  onAportesFpnChange(valor: number): void {
    this.estuPreviosData.contributions_fpn = valor;
    this.sincronizar();
  }

  onModalidadChange(valor: number | null): void {
    this.estuPreviosData.modality_id = valor;
    this.sincronizar();
  }

  ondepartmensChange(valor: number | null): void {
    this.estuPreviosData.region_id = null;
    this.municipalities = [];
    if (valor == null) {
      this.depto_id = null;
      return;
    }
    this.listar_municipalities(valor);
  }

  onmunicipalityChange(valor: number): void {
    this.estuPreviosData.region_id = valor;
    console.log('regionnn', this.estuPreviosData.region_id);
  }

  onTieneAatisChange(valor: boolean | null): void {
    if (!valor) this.estuPreviosData.aatis = '';
  }

  get colClass(): string {
    const w = this.esAcuerdoMarco ? 'col-md-3' : 'col-md-4';
    return w;
  }

  // OPCIONES HAVE_AATIS

  options = {
    si: true,
    no: false,
  };

  selectedOption: boolean | null = null;

  get optionsList() {
    return Object.entries(this.options).map(([key, value]) => ({
      label: key,
      value,
    }));
  }
}
