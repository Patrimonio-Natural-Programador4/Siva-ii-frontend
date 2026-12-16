import { ChangeDetectorRef, Component, DestroyRef, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Router, ActivatedRoute } from '@angular/router';
import { PageHeader } from '@shared';
import { TitleCasePipe } from '@angular/common';

import { ResponseRequest } from 'src/app/models/response-request';
import { EvaluacionCapacidadesService } from 'src/app/services/evaluacion-capacidades/evaluacion-capacidades.service';
import { EvaluacionCapacidadesModel } from 'src/app/models/evaluacion-capacidades';
import { Programs } from 'src/app/models/programs';
import { ProgramsService } from 'src/app/services/programs.service';
import { PidModel } from 'src/app/models/pids';
import { PidsService } from 'src/app/services/pids/pids.service';
import { ImplementerModel } from 'src/app/models/implementers';
import { ImplementersService } from 'src/app/services/implementers/implementers.service';
import { PersonModel } from 'src/app/models/personas';
import { PersonsService } from 'src/app/services/personas.service';
import { CapacityAssessmentStateModel } from 'src/app/models/estado-evaluacion-capacidades';
import { CapacityAssessmentStateService } from 'src/app/services/CapacityAssessmentsStates.service';
import { ModalidadModel } from 'src/app/models/modalidades';
import { ModalitiesService } from 'src/app/services/modalidades.service';
import { LogLevel } from '@azure/msal-browser';
import { HttpErrorResponse } from '@angular/common/http';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { AuthService } from '@core';
import { UsuariosService } from 'src/app/services/usuarios.service';
import { Usuarios } from 'src/app/models/usuarios';
import { PilarModel } from 'src/app/models/pilares';
import { PilaresService } from 'src/app/services/pilares/pilares.service';
import { NgSelectModule } from '@ng-select/ng-select';
import { MatStepperModule } from '@angular/material/stepper';
import { catchError, map, of, Subject, switchMap } from 'rxjs';
import { UsuarioAsignableAprobacion } from 'src/app/models/asignacion-responsable-aprobacion';
import { I } from '@angular/cdk/keycodes';

@Component({
  selector: 'evaluacion-capacidades-formulario',
  imports: [
    PageHeader,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    CommonModule,
    TitleCasePipe,
    NgSelectModule,
    MatStepperModule,
  ],
  templateUrl: './evaluacion-capacidades-formulario.html',
  styleUrl: './evaluacion-capacidades-formulario.scss',
})
export class EvaluacionCapacidadesFormulario implements OnInit {
  private readonly EvaluacionCapacidadesService = inject(EvaluacionCapacidadesService);
  private readonly ProgramsService = inject(ProgramsService);
  private readonly PidsService = inject(PidsService);
  private readonly ImplementersService = inject(ImplementersService);
  private readonly PersonsService = inject(PersonsService);
  private readonly CapacityAssessmentStateService = inject(CapacityAssessmentStateService);
  private readonly ModalitiesService = inject(ModalitiesService);
  private readonly UsuariosService = inject(UsuariosService);
  private readonly PilarService = inject(PilaresService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly router = inject(Router);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly destroyRef = inject(DestroyRef);
  private readonly cambiosFlujo = new Subject<{ programId: number; pillarId: number } | null>();

  private readonly auth = inject(AuthService);
  user = toSignal(this.auth.user());

  accion = 'Nuevo';
  guidEvaCapacidades: string | null = null;
  isLoading = false;
  programs: Programs[] = [];
  pids: PidModel[] = [];
  implementers: ImplementerModel[] = [];
  persons: PersonModel[] = [];
  states: CapacityAssessmentStateModel[] = [];
  modalities: ModalidadModel[] = [];
  userFound: Usuarios = {};
  programsByMtf: Programs[] = [];
  tipoImplementadora: string | null = null;
  pilares: PilarModel[] = [];
  revisores: UsuarioAsignableAprobacion[] = [];
  asignaRevisor = false;
  consultandoFlujo = false;
  errorFlujo = false;
  code = 'Evaluación-capacidad';
  max_number = 1;
  evaCapacidadesData: EvaluacionCapacidadesModel = new EvaluacionCapacidadesModel({
    name: '',
    observation: '',
    approximate_value: 0,
    policy_approval_date: '',
    document_signature_date: '',
    start_date: '',
    end_date: '',
    codigo: this.code,
    programa: '',
    program_id: 0,
    pid: '',
    pid_id: null,
    implementer: '',
    implementer_id: undefined,
    aproval_request: '',
    person: '',
    persons_id: undefined,
    capacity_assessments_state: '',
    capacity_assessments_states_id: 1,
    modalitie: '',
    //modality_id: 0,
    pilar: '',
  });

  responseRequest: ResponseRequest = new ResponseRequest({
    mensaje: '',
    identity: undefined,
    solicitud_exitosa: false,
  });

  ngOnInit(): void {
    this.cambiosFlujo
      .pipe(
        switchMap(datos => {
          if (!datos) return of(null);
          return this.EvaluacionCapacidadesService.getRevisoresInicio(
            datos.programId,
            datos.pillarId
          ).pipe(
            catchError((error: HttpErrorResponse) => {
              this.errorFlujo = true;
              this.snackBar.open(
                error.error?.detail ?? 'Error al consultar el flujo de aprobación',
                '',
                { duration: 6000 }
              );
              return of(null);
            })
          );
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(flujo => {
        this.consultandoFlujo = false;
        this.asignaRevisor = flujo?.asigna_revisor ?? false;
        this.revisores = flujo?.usuarios ?? [];
        this.cdr.detectChanges();
      });
    const x = this.getUserByEmail();

    this.guidEvaCapacidades = this.activatedRoute.snapshot.params['guid'] ?? null;
    this.accion = this.guidEvaCapacidades ? 'Editar' : 'Nuevo';

    this.listarPids();
    this.listarImplementers();
    this.listarPersons();
    this.listarStates();
    this.listarModalities();
    this.evaCapacidadesData.program_id = 2;
    this.listarPilares();

    if (this.guidEvaCapacidades) {
      this.EvaluacionCapacidadesService.getPorGuid(this.guidEvaCapacidades).subscribe({
        next: data => {
          this.evaCapacidadesData = new EvaluacionCapacidadesModel(data);
          this.onImplementerChange(this.evaCapacidadesData.implementer_id ?? null);
          this.onFlujoChange();
          this.cdr.detectChanges();
        },
        error: () => {
          this.snackBar.open('Error al cargar la evaluación de capacidades', '', {
            duration: 3000,
          });
        },
      });
    }
  }

  getImplementerbyid(id: number | undefined) {
    const implemeterSelected = this.implementers.find(i => i.id == id);
    return implemeterSelected?.acronym;
  }

  guardarEvaluacionCapacidades(enviarAprobacion = false): void {
    if (this.isLoading) return;
    if (enviarAprobacion && (this.consultandoFlujo || this.errorFlujo)) {
      this.snackBar.open('No fue posible verificar el flujo de aprobación', '', { duration: 6000 });
      return;
    }
    this.isLoading = true;

    const codigo$ = this.guidEvaCapacidades
      ? of(this.evaCapacidadesData.codigo)
      : this.EvaluacionCapacidadesService.getCodigoNumeroMayor().pipe(
          map(r => {
            if (!r.solicitud_exitosa || !Number.isSafeInteger(r.identity) || r.identity < 0) {
              throw new Error('No fue posible obtener el consecutivo de evaluación');
            }
            const acronimo = this.getImplementerbyid(this.evaCapacidadesData.implementer_id);
            if (!acronimo) {
              throw new Error('Seleccione una implementadora con acrónimo');
            }
            return `${acronimo}-${r.identity + 1}`;
          })
        );

    codigo$
      .pipe(
        switchMap(code => {
          const payload: any = {
            ...this.evaCapacidadesData,
            code,
            enviar_aprobacion: enviarAprobacion,
            reviewer_user_id: enviarAprobacion ? this.evaCapacidadesData.reviewer_user_id : null,
          };

          if (!payload.policy_approval_date) payload.policy_approval_date = null;
          if (!payload.document_signature_date) payload.document_signature_date = null;
          if (!payload.start_date) payload.start_date = null;
          if (!payload.end_date) payload.end_date = null;
          delete payload.codigo;

          console.log('CODE_ payload', payload.code);

          return this.guidEvaCapacidades
            ? this.EvaluacionCapacidadesService.updateEvaCapacidades(
                this.guidEvaCapacidades,
                payload
              )
            : this.EvaluacionCapacidadesService.saveEvaCapacidades(payload);
        })
      )
      .subscribe({
        next: response => {
          this.isLoading = false;
          if (response.solicitud_exitosa) {
            this.snackBar.open(response.mensaje ?? 'Operación exitosa', '', { duration: 3000 });
            this.router.navigate(['/acuerdos/evaluacion-capacidades']);
          } else {
            this.snackBar.open(response.mensaje ?? 'Error al guardar', '', { duration: 6000 });
          }
        },
        error: (err: unknown) => {
          this.isLoading = false;
          const mensaje =
            err instanceof HttpErrorResponse
              ? (err.error?.mensaje ??
                err.error?.detail ??
                'Error al guardar la evaluación de capacidades')
              : err instanceof Error
                ? err.message
                : 'Error al guardar la evaluación de capacidades';
          this.snackBar.open(mensaje, '', { duration: 10000 });
        },
      });
  }

  volver(): void {
    this.router.navigate(['/acuerdos/evaluacion-capacidades']);
  }

  listarPids() {
    this.PidsService.getPids().subscribe({
      next: r => {
        this.pids = r;
        this.cdr.detectChanges();
      },
      error: e => console.error(e),
    });
  }

  listarImplementers() {
    this.ImplementersService.getImplementers().subscribe({
      next: r => {
        this.implementers = r.sort((a, b) =>
          (a.name || a.acronym || '').localeCompare(b.name || b.acronym || '')
        );
        this.onImplementerChange(this.evaCapacidadesData.implementer_id ?? null);
        this.cdr.detectChanges();
      },
      error: e => console.error(e),
    });
  }

  listarPersons() {
    this.PersonsService.getPersons().subscribe({
      next: r => {
        this.persons = r;
        this.cdr.detectChanges();
      },
      error: e => console.error(e),
    });
  }

  listarPilares() {
    this.PilarService.getPilars().subscribe({
      next: r => {
        console.log('Pilares ', r);

        this.pilares = r;
        this.cdr.detectChanges();
      },
      error: e => console.error(e),
    });
  }

  listarStates() {
    this.CapacityAssessmentStateService.getCapStates().subscribe({
      next: r => {
        this.states = r;
        this.cdr.detectChanges();
      },
      error: e => console.error(e),
    });
  }

  listarModalities() {
    this.ModalitiesService.getModalities().subscribe({
      next: r => {
        this.modalities = r;
        this.cdr.detectChanges();
      },
      error: e => console.error(e),
    });
  }

  getCodigoNumeroMayor() {
    this.EvaluacionCapacidadesService.getCodigoNumeroMayor().subscribe({
      next: r => {
        this.max_number = parseInt(r.mensaje);
        this.cdr.detectChanges();
        console.log('MAXIMOOO', this.max_number);
      },
      error: e => console.error(e),
    });
  }

  getUserByEmail() {
    const email = this.user()?.email;
    if (!email) {
      return;
    }

    this.UsuariosService.getUserByEmail(email).subscribe({
      next: user => {
        this.userFound = user;
        this.cdr.detectChanges();
        const guid = this.userFound.guid;
        if (guid) {
          this.getProgramsByMtf(guid);
        }
      },
      error: e => console.error(e),
    });
  }

  getProgramsByMtf(msf: string) {
    this.UsuariosService.getProgramsByMsf(msf).subscribe({
      next: program => {
        this.programsByMtf = program;
        this.cdr.detectChanges();
      },
      error: e => console.error(e),
    });
  }

  onImplementerChange(implementerId: number | null): void {
    const implementadora = this.implementers.find(i => i.id === Number(implementerId));
    this.tipoImplementadora = implementadora?.implementer_type_name ?? null;
  }

  onFlujoChange(): void {
    this.evaCapacidadesData.reviewer_user_id = null;
    this.asignaRevisor = false;
    this.revisores = [];
    this.errorFlujo = false;
    const programId = Number(this.evaCapacidadesData.program_id);
    const pillarId = Number(this.evaCapacidadesData.pillar_id);
    this.consultandoFlujo = !!programId && !!pillarId;
    this.cambiosFlujo.next(this.consultandoFlujo ? { programId, pillarId } : null);
  }
}
