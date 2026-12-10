import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AporteFpn } from 'src/app/models/fuentes';
import { EjecucionAporte, EntidadEjecutora } from 'src/app/models/ejecucion-aportes';

@Component({
  selector: 'app-tabla-ejecucion',
  imports: [CommonModule, FormsModule],
  templateUrl: './tabla-ejecucion.html',
})
export class TablaEjecucion {
  @Input() fuentes: AporteFpn[] = [];
  @Input() entidades: EntidadEjecutora[] = [];
  @Input() ejecucion: EjecucionAporte[] = [];
  @Input() editable = false;
  @Output() readonly ejecucionChange = new EventEmitter<EjecucionAporte[]>();

  valor(adquisicion: number, entidad: number): number | null {
    return (
      this.ejecucion
        .find(fila => fila.adquisition_id === adquisicion)
        ?.valores.find(valor => valor.implementer_id === entidad)?.value ?? null
    );
  }

  cambiar(adquisicion: number, entidad: number, value: number | null): void {
    this.ejecucion = this.ejecucion.map(fila =>
      fila.adquisition_id !== adquisicion
        ? fila
        : {
            ...fila,
            valores: fila.valores.map(valor =>
              valor.implementer_id !== entidad ? valor : { ...valor, value }
            ),
          }
    );
    this.ejecucionChange.emit(this.ejecucion);
  }

  totalFila(adquisicion: number): number {
    return (
      this.ejecucion
        .find(fila => fila.adquisition_id === adquisicion)
        ?.valores.reduce((total, valor) => total + (valor.value ?? 0), 0) ?? 0
    );
  }

  totalEntidad(entidad: number): number {
    return this.fuentes.reduce(
      (total, fuente) => total + (this.valor(fuente.adquisition_id, entidad) ?? 0),
      0
    );
  }

  get totalAportes(): number {
    return this.fuentes.reduce((total, fuente) => total + fuente.complementary_value, 0);
  }

  get totalEjecucion(): number {
    return this.fuentes.reduce((total, fuente) => total + this.totalFila(fuente.adquisition_id), 0);
  }
}
