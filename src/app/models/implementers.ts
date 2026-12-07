// modelo programas prueba

export class ImplementerModel {
  id?: number;
  acronym?: string;
  name?: string;
  identification_type?: number;
  type_id?: number | null;
  description?: string | null;
  identification_number?: string | number | null;
  identification_dv?: number | null;
  address?: string | null;
  phone?: string | null;
  email?: string | null;
  web_page?: string | null;
  manager?: string | null;
  is_international?: boolean | null;
  sicof_name?: string | null;
  implementer_type_name?: string | null;
  created_at?: Date | string;
  updated_at?: Date | string;
  constructor(data?: Partial<ImplementerModel>) {
    Object.assign(this, data);
  }
}
