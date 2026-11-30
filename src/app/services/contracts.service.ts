import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@env/environment';
import { ContractListResponse } from '../models/contracts';

@Injectable({
  providedIn: 'root',
})
export class ContractsService {
  private readonly apiUrl = `${environment.apiUrl2}/contratos`;
  private readonly http = inject(HttpClient);

  getContracts(
    page = 1,
    pageSize = 20,
    search = '',
    anios: number[] = [],
    id_tipos: number[] = [],
    id_pilares: number[] = [],
    id_programas: number[] = [],
    id_categorias_gasto: number[] = [],
    id_tipos_compra: number[] = []
  ): Observable<ContractListResponse> {
    let params = new HttpParams()
      .set('p_page', page.toString())
      .set('p_page_size', pageSize.toString());

    if (search && search.trim().length > 0) {
      params = params.set('p_search', search.trim());
    }
    if (anios && anios.length > 0) {
      anios.forEach(anio => (params = params.append('p_years', anio.toString())));
    }
    if (id_tipos && id_tipos.length > 0) {
      id_tipos.forEach(id => (params = params.append('p_contract_type_ids', id.toString())));
    }
    if (id_pilares && id_pilares.length > 0) {
      id_pilares.forEach(id => (params = params.append('p_pillar_ids', id.toString())));
    }
    if (id_programas && id_programas.length > 0) {
      id_programas.forEach(id => (params = params.append('p_program_ids', id.toString())));
    }
    if (id_categorias_gasto && id_categorias_gasto.length > 0) {
      id_categorias_gasto.forEach(
        id => (params = params.append('p_expense_category_ids', id.toString()))
      );
    }
    if (id_tipos_compra && id_tipos_compra.length > 0) {
      id_tipos_compra.forEach(id => (params = params.append('p_purchase_type_ids', id.toString())));
    }

    return this.http.get<ContractListResponse>(`${this.apiUrl}/listar`, { params });
  }

  getListadosFiltros(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/listados`);
  }
}
