import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '@env/environment';
import { Observable } from 'rxjs';
import { CoreCategoryModel } from 'src/app/models/core-category';

@Injectable({
  providedIn: 'root',
})
export class CoreCategoryService {
  private readonly http = inject(HttpClient);

  getCoreCategories(): Observable<CoreCategoryModel[]> {
    return this.http.get<CoreCategoryModel[]>(`${environment.apiUrl2}/nucleos`);
  }
}
