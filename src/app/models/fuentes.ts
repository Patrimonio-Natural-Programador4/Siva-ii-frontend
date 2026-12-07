export interface ActividadFuente {
  id: number;
  code: string;
  description: string | null;
}

export interface AporteFpn {
  id?: number;
  adquisition_id: number;
  pid_id: number;
  activity_id: number;
  complementary_value: number;
  pid_name?: string | null;
  pillar_name?: string | null;
  activity_code?: string | null;
  activity_description?: string | null;
  detail?: string | null;
}
