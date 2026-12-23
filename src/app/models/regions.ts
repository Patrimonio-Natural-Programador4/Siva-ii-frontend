export class RegionModel {
  id?: number;
  code?: string;
  region_id?: number;
  name?: string;
  description?: string;
  created_at?: string;
  updated_at?: string;
  lat?: string;
  long?: string;

  constructor(data: Partial<RegionModel> = {}) {
    Object.assign(this, data);
  }
}
