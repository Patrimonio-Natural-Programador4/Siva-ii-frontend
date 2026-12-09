import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { environment } from '@env/environment';
import { Observable, throwError } from 'rxjs';
import { AcquisitionsListSP } from 'src/app/models/acquisitions';
import { ActividadFuente } from 'src/app/models/fuentes';
import { AcquisitionsService } from '../acquisitions/acquisitions.service';

@Injectable({ providedIn: 'root' })
export class FuentesService {
  private readonly http = inject(HttpClient);
  private readonly acquisitions = inject(AcquisitionsService);

  getActividades(): Observable<ActividadFuente[]> {
    return this.http.get<ActividadFuente[]>(`${environment.apiUrl2}/actividades`, {
      params: { nivel: 4 },
    });
  }

  buscar(actividad: number | null, pid: number | null): Observable<AcquisitionsListSP[]> {
    if (!actividad && !pid) return throwError(() => new Error('Seleccione una actividad o un PID'));
    // La función permite page=-1 para recuperar todos los resultados y paginarlos en el drawer.
    return this.acquisitions.getAcquisitionsFilter(
      -1,
      '',
      pid ?? -1,
      actividad ?? -1,
      [],
      [],
      [],
      null,
      96,
      true
    );
  }
}
