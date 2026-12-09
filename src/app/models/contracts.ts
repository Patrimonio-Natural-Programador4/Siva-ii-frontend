export interface ContractListSP {
  id: number | null;
  code: string | null;
  description: string | null;
  year: number | null;
  start_contract_date: string | null;
  end_contract_date: string | null;
  subscription_date: string | null;
  policy_date: string | null;
  final_date: string | null;
  early_settlement_date: string | null;
  identification_type: string | null;
  identification_number: string | null;
  bank_code: string | null;
  bank_account: string | null;
  address_line_1: string | null;
  address_line_2: string | null;
  mobile_phone: string | null;
  program_id: number | null;
  program_name: string | null;
  contract_type_id: number | null;
  contract_type_name: string | null;
  contract_type_code: string | null;
  contract_type_color: string | null;
  pillar_id: number | null;
  pillar_name: string | null;
  pillar_color: string | null;
  expense_category_id: number | null;
  expense_category_name: string | null;
  purchase_type_id: number | null;
  purchase_type_name: string | null;
  purchase_type_color: string | null;
  contract_id: number | null;
  terms_reference_id: number | null;
  is_currency_usd: boolean | null;
  policy_approval: boolean | null;
  observations: string | null;
  causes_early_termination: string | null;
  sharepoint_code_new: string | null;
  functions_and_activities: string | null;
  dibursement: string | null;
  monthly_time: number | null;
  final_duration: number | null;
  value: number | null;
  initial_value: number | null;
  final_value: number | null;
  total_adition: number | null;
  released_resource: number | null;
  last_dibursement: number | null;
  dibursement_value: number | null;
  total_value: number | null;
  accumulated_value: number | null;
  settle_value: number | null;
  apropiado_contrato?: number | null;
  remaining_value: number | null;
  created_at: string | null;
  updated_at: string | null;
  total_records?: number | null;
  total_registros?: number | null;
}

export interface ContractTotals {
  valor_contrato: number;
  valor_ejecutado: number;
  valor_por_ejecutar: number;
}

export interface ContractListResponse {
  items: ContractListSP[];
  totales_generales: ContractTotals;
}
