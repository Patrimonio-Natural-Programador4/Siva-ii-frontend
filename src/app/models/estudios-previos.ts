import { ObjetivoEstudio } from './agreements-products';
import { DesembolsoEstudio } from './desembolsos-estudio';
import { AporteEi } from './aportes-ei';
import { AporteFpn } from './fuentes';
import { EjecucionAporte } from './ejecucion-aportes';
import { RisksModel } from './risks';
import { AgreementCoreModel } from './agreement-core';

export class PreviousStudiesModel {
  riesgos?: RisksModel[];
  ejecucion_aportes?: EjecucionAporte[];
  aportes_ei?: AporteEi[];
  id?: number;
  precedents?: string;
  justification?: string;
  scope?: string;
  overall_objective?: string;
  term?: string;
  obligations?: string;
  supervisor?: string;
  contact_ei?: string | null;
  participants_ei?: string | null;
  user_session?: number;
  create_date?: string | Date;
  total_value?: number;
  contributions_ei?: number;
  total_value_executes_fpn?: number;
  total_value_executes_ei?: number;
  previous_studies_states_id?: number;
  prev_studies_state?: string;
  app_request?: string;
  implementer_id?: number;
  implementers?: string;
  persons?: string;
  persons_id?: number;
  capacity_assessment?: string;
  capacity_assessment_id?: number;
  capacity_assessment_guid?: string | null;
  contributions_fpn?: number;
  estimated_term?: string;
  programs?: string;
  program_id?: number;
  codde?: string;
  approval_request_id?: number;
  guid?: string;
  total_registros?: number;
  capacity_assessments_states_id?: number;
  enviar_aprobacion?: boolean;
  agreetment_id?: number;
  modality_id?: number | null;
  agreement_type_id?: number | null;
  agreement_type?: string;
  modality?: string;
  objetivos?: ObjetivoEstudio[];
  desembolsos?: DesembolsoEstudio[];
  framework_agreement_id?: number | null;
  aportes_fpn?: AporteFpn[];

  department?: string;
  municipality?: string;
  village?: string;
  have_aatis?: boolean;
  aatis?: string;
  councils?: string;
  resguardo?: string;
  region_id?: number | null | undefined;
  municipio_id?: number | null | undefined;
  cores?: AgreementCoreModel[];
  depto_id?: number | null;
  hectares?: number | null;
  beneficiaries?: number | null;

  constructor(data?: Partial<PreviousStudiesModel>) {
    Object.assign(this, data);
  }
}

export class PreviousStudiesCreateModel {
  id?: number;
  precedents?: string;
  justification?: string;
  scope?: string;
  overall_objective?: string;
  term?: string;
  obligations?: string;
  supervisor?: string;
  contact_ei?: string | null;
  participants_ei?: string | null;
  user_session?: number;
  create_date?: string | Date;
  total_value?: number;
  contributions_ei?: number;
  total_value_executes_fpn?: number;
  total_value_executes_ei?: number;
  prev_studies_state?: string;
  previous_studies_states_id?: number;
  implementer_id?: number;
  persons?: string;
  persons_id?: number;
  capacity_assessment_id?: number;
  capacity_assessment?: string;
  aproval_request?: string;
  approval_request_id?: number;
  contributions_fpn?: number;
  estimated_term?: string;
  program_id?: number;
  guid?: string;

  modality_id?: number;
  agreement_type_id?: number;
  framework_agreement_id?: number;

  department?: string;
  municipality?: string;
  village?: string;
  have_aatis?: boolean;
  aatis?: string;
  councils?: string;
  resguardo?: string;
  region_id?: number | null | undefined;
  municipio_id?: number | null | undefined;
  cores?: AgreementCoreModel[];
  hectares?: number | null;
  beneficiaries?: number | null;

  constructor(data?: Partial<PreviousStudiesCreateModel>) {
    Object.assign(this, data);
  }
}

export class PreviousStudiesListModel {
  id?: number;
  precedents?: string;
  justification?: string;
  scope?: string;
  overall_objective?: string;
  term?: string;
  obligations?: string;
  supervisor?: string;
  user_session?: number;
  create_date?: string | Date;
  total_value?: number;
  contributions_ei?: number;
  total_value_executes_fpn?: number;
  total_value_executes_ei?: number;
  prev_studies_state?: string;
  previous_studies_states_id?: number;
  implementer_id?: number;
  implementer?: string;
  persons?: string;
  persons_email?: string;
  persons_id?: number;
  capacity_assessment_id?: number;
  capacity_assessment?: string;
  aproval_request?: string;
  approval_request_id?: number;
  contributions_fpn?: number;
  estimated_term?: string;
  program_id?: number;
  program_name?: string;
  codde?: string;
  guid?: string;
  pending_my_approval?: boolean;
  user_id?: number;
  guid_msft?: string;
  step_order_actual_request?: number;
  guid_msft_adjustment?: string;
  total_records?: number;
  modality_id?: number;
  agreement_type_id?: number;
  agreement_type?: string;
  modality?: string;

  department?: string;
  municipality?: string;
  village?: string;
  have_aatis?: boolean;
  aatis?: string;
  councils?: string;
  resguardo?: string;

  constructor(data?: Partial<PreviousStudiesListModel>) {
    Object.assign(this, data);
  }
}
