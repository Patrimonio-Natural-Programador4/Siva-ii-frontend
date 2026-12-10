import { ChangeDetectorRef, Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AporteEi } from 'src/app/models/aportes-ei';
import { AporteFpn } from 'src/app/models/fuentes';
import {
  EjecucionAporte,
  entidadesEjecutoras,
  errorEjecucion,
} from 'src/app/models/ejecucion-aportes';
import { TablaEjecucion } from './tabla-ejecucion';

@Component({
  selector: 'app-ejecucion-drawer',
  imports: [MatButtonModule, MatIconModule, TablaEjecucion],
  templateUrl: './ejecucion-drawer.html',
  styleUrl: './ejecucion-drawer.scss',
})
export class EjecucionDrawer {
  @Input() fuentes: AporteFpn[] = [];
  @Input() entidades: AporteEi[] = [];
  @Input() ejecucion: EjecucionAporte[] = [];
  @Output() readonly guardar = new EventEmitter<EjecucionAporte[]>();
  @Output() readonly cerrar = new EventEmitter<void>();
  private readonly snack = inject(MatSnackBar);
  private readonly cdr = inject(ChangeDetectorRef);
  borrador: EjecucionAporte[] = [];

  preparar(): void {
    this.borrador = this.fuentes.map(fuente => ({
      adquisition_id: fuente.adquisition_id,
      valores: this.columnas.map(entidad => ({
        implementer_id: entidad.id,
        value:
          this.ejecucion
            .find(fila => fila.adquisition_id === fuente.adquisition_id)
            ?.valores.find(valor => valor.implementer_id === entidad.id)?.value ?? 0,
      })),
    }));
    this.cdr.markForCheck();
  }

  get columnas() {
    return entidadesEjecutoras(this.entidades);
  }
  get error() {
    return errorEjecucion(this.fuentes, this.entidades, this.borrador);
  }
  confirmar(): void {
    if (this.error) {
      this.snack.open(this.error, 'Cerrar', { duration: 5000 });
      return;
    }
    this.guardar.emit(this.borrador);
  }
}
