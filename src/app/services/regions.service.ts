import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { inject } from '@angular/core/primitives/di';
import { environment } from '@env/environment';
import { Observable } from 'rxjs';
import { ResponseRequest } from '../models/response-request';
import { RegionModel } from '../models/regions';

@Injectable({
  providedIn: 'root',
})
export class regionsService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl2}/regiones`;

  get_departments(): Observable<RegionModel[]> {
    return this.http.get<RegionModel[]>(`${this.baseUrl}/departamentos`);
  }

  get_municipalities(region_id: number): Observable<RegionModel[]> {
    return this.http.get<RegionModel[]>(`${this.baseUrl}/municipios/${region_id}`);
  }
}
