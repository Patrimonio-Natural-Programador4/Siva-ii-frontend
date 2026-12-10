import { Component, DestroyRef, EventEmitter, Input, Output, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MtxDrawer } from '@ng-matero/extensions/drawer';
import { takeUntil } from 'rxjs';
import { AporteEi } from 'src/app/models/aportes-ei';
import { AporteFpn } from 'src/app/models/fuentes';
import {
  EjecucionAporte,
  entidadesEjecutoras,
  errorEjecucion,
} from 'src/app/models/ejecucion-aportes';
import { EjecucionDrawer } from './ejecucion-drawer';
import { TablaEjecucion } from './tabla-ejecucion';

@Component({
  selector: 'app-ejecucion-aportes',
  imports: [MatButtonModule, MatIconModule, TablaEjecucion],
  templateUrl: './ejecucion-aportes.html',
})
export class EjecucionAportes {
  @Input() fuentes: AporteFpn[] = [];
  @Input() entidades: AporteEi[] = [];
  @Input() ejecucion: EjecucionAporte[] | undefined;
  @Input() disabled = false;
  @Output() readonly ejecucionChange = new EventEmitter<EjecucionAporte[]>();
  private readonly drawer = inject(MtxDrawer);
  private readonly destroyRef = inject(DestroyRef);

  get columnas() {
    return entidadesEjecutoras(this.entidades);
  }
  get puedeAbrir() {
    return this.fuentes.length > 0 || this.ejecucion !== undefined;
  }
  get error() {
    return this.ejecucion === undefined
      ? null
      : errorEjecucion(this.fuentes, this.entidades, this.ejecucion);
  }

  abrir(): void {
    if (this.disabled || !this.puedeAbrir) return;
    const ref = this.drawer.open(EjecucionDrawer, { position: 'right', width: '95vw' });
    ref.instance.fuentes = this.fuentes;
    ref.instance.entidades = this.entidades;
    ref.instance.ejecucion = this.ejecucion ?? [];
    ref.instance.preparar();
    ref.instance.guardar
      .pipe(takeUntil(ref.afterDismissed()), takeUntilDestroyed(this.destroyRef))
      .subscribe(valor => {
        this.ejecucionChange.emit(valor);
        ref.dismiss();
      });
    ref.instance.cerrar
      .pipe(takeUntil(ref.afterDismissed()), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => ref.dismiss());
  }
}
