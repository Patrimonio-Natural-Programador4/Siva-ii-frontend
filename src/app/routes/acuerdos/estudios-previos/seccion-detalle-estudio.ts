import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { SeccionesEstudio } from './secciones-estudio';

@Component({
  selector: 'app-seccion-detalle-estudio',
  imports: [CommonModule, MatButtonModule, MatIconModule],
  templateUrl: './seccion-detalle-estudio.html',
  styleUrl: './estudios-previos-formulario/estudios-previos-formulario.scss',
})
export class SeccionDetalleEstudio {
  @Input({ required: true }) controlador!: SeccionesEstudio;
  @Input({ required: true }) seccion!: 'objetivos' | 'desembolsos';
  @Input() isLoading = false;
  @Input() cargandoEstudio = false;
  @Input() errorCarga = false;
}
