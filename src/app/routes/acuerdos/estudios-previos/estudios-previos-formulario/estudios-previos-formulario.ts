import { ProgramsService } from 'src/app/services/programs.service';
import { EvaluacionCapacidadesModel } from 'src/app/models/evaluacion-capacidades';
import { EvaluacionCapacidadesService } from 'src/app/services/evaluacion-capacidades/evaluacion-capacidades.service';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { Router, ActivatedRoute } from '@angular/router';

import { ImplementersService } from 'src/app/services/implementers/implementers.service';
//import { PersonsService } from 'src/app/services/personas.service';
//import { CapacityAssessmentStateService } from 'src/app/services/CapacityAssessmentsStates.service';
//import { CapacityAssessmentStateModel } from 'src/app/models/estado-evaluacion-capacidades';
import { PreviousStudiesModel } from 'src/app/models/estudios-previos';
import { ImplementerModel } from 'src/app/models/implementers';
//import { PersonModel } from 'src/app/models/personas';
import { Programs } from 'src/app/models/programs';
import { EstudiosPreviosRiesgosTabla } from 'src/app/routes/acuerdos/estudios-previos/estudios-previos-riesgos/estudios-previos-riesgos-tabla/estudios-previos-riesgos-tabla';
import { DocumentosEvaluacion } from '../documentos-evaluacion/documentos-evaluacion';

import { CommonModule, TitleCasePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatStepperModule } from '@angular/material/stepper';
import { PageHeader } from '@shared';
import { ResponseRequest } from 'src/app/models/response-request';
import { SeccionesEstudio } from '../secciones-estudio';
import { SeccionDetalleEstudio } from '../seccion-detalle-estudio';
import { NgSelectModule } from '@ng-select/ng-select';
import { MatTableModule } from '@angular/material/table';
import { takeUntil } from 'rxjs';
import { Fuentes } from '../../fuentes/fuentes';
import { AporteFpn } from 'src/app/models/fuentes';
import { AportesEi } from '../../aportes-ei/aportes-ei';
import { EjecucionAportes } from '../../ejecucion-aportes/ejecucion-aportes';
import { errorEjecucion } from 'src/app/models/ejecucion-aportes';
import { regionsService } from 'src/app/services/regions.service';
import { RegionModel } from 'src/app/models/regions';
import { EstudiosPreviosNucleos } from '../estudios-previos-nucleos/estudios-previos-nucleos';

@Component({
  selector: 'app-estudios-previos-formulario',
  imports: [
    PageHeader,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatStepperModule,
    MatSnackBarModule,
    CommonModule,
    MatStepperModule,
    EstudiosPreviosRiesgosTabla,
    DocumentosEvaluacion,
    TitleCasePipe,
    NgSelectModule,
    MatTableModule,
    AportesEi,
    EjecucionAportes,
    SeccionDetalleEstudio,
    EstudiosPreviosNucleos,
  ],
  templateUrl: './estudios-previos-formulario.html',
  styleUrl: './estudios-previos-formulario.scss',
})
export class EstudiosPreviosFormulario extends SeccionesEstudio implements OnInit {
  private readonly ImplementersService = inject(ImplementersService);
  //private readonly PersonsService = inject(PersonsService);
  //private readonly CapacityAssessmentStateService = inject(CapacityAssessmentStateService);
  private readonly EvaluacionCapacidadesService = inject(EvaluacionCapacidadesService);
  private readonly ProgramsService = inject(ProgramsService);

  private readonly router = inject(Router);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly regionService = inject(regionsService);

  regions: RegionModel[] = [];
  municipalities: RegionModel[] = [];
  depto_id: number | null = null;
  readonly opcionesAatis = [
    { label: 'Si', value: true },
    { label: 'No', value: false },
  ];

  accion = 'Nuevo';
  idEstPrevios: number | null = null;
  guidEstudio: string | null = null;
  isLoading = false;
  cargandoEstudio = false;
  errorCarga = false;
  implementers: ImplementerModel[] = [];
  //persons: PersonModel[] = [];
  //states: CapacityAssessmentStateModel[] = [];
  capacity: EvaluacionCapacidadesModel[] = [];
  programs: Programs[] = [];
  readonly columnasAportes = ['pid', 'pilar', 'actividad', 'nombre', 'aporte', 'acciones'];

  get totalAportesFpn(): number {
    return (this.estuPreviosData.aportes_fpn ?? []).reduce(
      (total, aporte) => total + aporte.complementary_value,
      0
    );
  }

  estuPreviosData: PreviousStudiesModel = new PreviousStudiesModel({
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
    //capacity_assessments_states_id: 0,
    implementer_id: undefined,
    //persons_id: undefined,
    capacity_assessment_id: 0,
    contributions_fpn: 0,
    // estimated_term: '',
    program_id: 0,
    enviar_aprobacion: false,
    agreement_type_id: undefined,
    modality_id: undefined,
    objetivos: [],
    desembolsos: [],
    aportes_fpn: [],
    aportes_ei: [],
  });

  responseRequest: ResponseRequest = new ResponseRequest({
    mensaje: '',
    identity: undefined,
    solicitud_exitosa: false,
  });

  ngOnInit(): void {
    const guidParam = this.activatedRoute.snapshot.params['guid'];
    this.guidEstudio = guidParam ?? null;
    this.accion = this.guidEstudio ? 'Editar' : 'Nuevo';

    this.listarImplementers();
    //this.listarPersons();
    //this.listarStates();
    this.listarCapacity();
    this.listarPrograms();
    this.listarEstadosDesembolso();
    this.listarDepartamentos();

    if (this.guidEstudio) {
      this.cargandoEstudio = true;
      this.EstudiosPreviosService.getPorGuid(this.guidEstudio).subscribe({
        next: data => {
          this.estuPreviosData = new PreviousStudiesModel(data);
          this.estuPreviosData.aportes_fpn = data.aportes_fpn ?? [];
          this.estuPreviosData.aportes_ei = data.aportes_ei ?? [];
          this.estuPreviosData.ejecucion_aportes = data.ejecucion_aportes?.length
            ? data.ejecucion_aportes
            : undefined;
          this.estuPreviosData.cores = data.cores ?? [];
          this.estuPreviosData.region_id = data.region_id ?? null;
          this.estuPreviosData.framework_agreement_id = data.framework_agreement_id ?? null;
          this.depto_id = data.depto_id ?? null;
          this.estuPreviosData.hectares = data.hectares ?? null;
          this.estuPreviosData.beneficiaries = data.beneficiaries ?? null;
          if (this.depto_id) this.listarMunicipios(this.depto_id);
          this.cargandoEstudio = false;
          this.cdr.markForCheck();
        },
        error: () => {
          this.cargandoEstudio = false;
          this.errorCarga = true;
          this.snackBar.open('Error al cargar el estudios previos', '', {
            duration: 3000,
          });
        },
      });
    }
  }

  listarImplementers() {
    this.ImplementersService.getImplementers().subscribe({
      next: r => {
        this.implementers = r.sort((a, b) =>
          (a.acronym || '').trim().localeCompare((b.acronym || '').trim())
        );
        this.cdr.markForCheck();
        console.log(r);
      },
      error: e => {
        console.error(e);
      },
    });
  }

  /*  listarPersons() {
      this.PersonsService.getPersons().subscribe({
        next: r => {
          this.persons = r;
          this.cdr.markForCheck();
          console.log(r);
        },
        error: e => {
          console.error(e);
        },
      });
    }*/

  /*listarStates() {
    this.CapacityAssessmentStateService.getCapStates().subscribe({
      next: r => {
        this.states = r;
        console.log(r);
      },
      error: e => {
        console.error(e);
      },
    });
  }*/

  listarCapacity() {
    this.EvaluacionCapacidadesService.getEvaCapacidades().subscribe({
      next: r => {
        this.capacity = r;
        console.log(r);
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
        console.log(r);
      },
      error: e => {
        console.error(e);
      },
    });
  }

  listarDepartamentos(): void {
    this.regionService.get_departments().subscribe({
      next: r => {
        this.regions = r;
        this.cdr.markForCheck();
      },
      error: e => console.error(e),
    });
  }

  listarMunicipios(deptoId: number): void {
    this.regionService.get_municipalities(deptoId).subscribe({
      next: r => {
        this.municipalities = r;
        this.cdr.markForCheck();
      },
      error: e => console.error(e),
    });
  }

  onDepartamentoChange(deptoId: number | null): void {
    this.estuPreviosData.region_id = null;
    this.municipalities = [];
    if (deptoId != null) this.listarMunicipios(deptoId);
  }

  onTieneAatisChange(valor: boolean | null): void {
    if (!valor) this.estuPreviosData.aatis = '';
  }

  guardarEstudiosPrevios(enviarAprobacion: boolean): void {
    if (this.isLoading || this.cargandoEstudio || this.errorCarga) {
      return;
    }

    const coreInvalido = (this.estuPreviosData.cores ?? []).some(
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
        this.estuPreviosData.aportes_fpn ?? [],
        this.estuPreviosData.aportes_ei ?? [],
        this.estuPreviosData.ejecucion_aportes
      );
      if (error) {
        this.snackBar.open(error + ' Revise Ejecución de aportes.', 'Cerrar', { duration: 5000 });
        return;
      }
    }
    this.isLoading = true;
    this.estuPreviosData.enviar_aprobacion = enviarAprobacion;

    const request$ = this.guidEstudio
      ? this.EstudiosPreviosService.updateEstPrevios(this.estuPreviosData)
      : this.EstudiosPreviosService.saveEstPrevios(this.estuPreviosData);

    request$.subscribe({
      next: response => {
        this.isLoading = false;
        if (response.solicitud_exitosa) {
          this.snackBar.open(response.mensaje ?? 'Operación exitosa', '', { duration: 3000 });
          this.router.navigate(['/acuerdos/estudios-previos']);
        } else {
          this.snackBar.open(response.mensaje ?? 'Error al guardar', '', { duration: 4000 });
        }
      },
      error: (error: HttpErrorResponse) => {
        this.isLoading = false;
        const mensaje =
          typeof error.error?.mensaje === 'string'
            ? error.error.mensaje
            : 'Error al guardar el estudio previo';
        this.snackBar.open(mensaje, '', { duration: 4000 });
      },
    });
    //console.log(this.estuPreviosData);
  }

  abrirFuentes(): void {
    const ref = this.drawer.open(Fuentes, { position: 'right', width: 'min(900px, 95vw)' });
    ref.instance.agregar
      .pipe(takeUntil(ref.afterDismissed()), takeUntilDestroyed(this.destroyRef))
      .subscribe(aporte => {
        const aportes = this.estuPreviosData.aportes_fpn ?? [];
        if (aportes.some(item => item.adquisition_id === aporte.adquisition_id)) {
          this.snackBar.open('Esta adquisición ya tiene un aporte FPN agregado', 'Cerrar', {
            duration: 4000,
          });
          return;
        }
        this.estuPreviosData.aportes_fpn = [...aportes, aporte];
        this.changeDetectorRef.markForCheck();
        ref.dismiss();
      });
    ref.instance.cerrar
      .pipe(takeUntil(ref.afterDismissed()), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => ref.dismiss());
  }

  quitarAporteFpn(aporte: AporteFpn): void {
    this.estuPreviosData.aportes_fpn = (this.estuPreviosData.aportes_fpn ?? []).filter(
      item => item !== aporte
    );
  }

  volver(): void {
    this.router.navigate(['/acuerdos/estudios-previos']);
  }

  soloNumeros(event: Event): void {
    const input = event.target as HTMLInputElement;
    const limpio = input.value.replace(/\D/g, '');
    input.value = limpio;
    this.estuPreviosData.term = limpio;
  }
}
