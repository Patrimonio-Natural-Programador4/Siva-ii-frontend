import { CommonModule } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  DestroyRef,
  EventEmitter,
  Output,
  inject,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule, NgForm } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ImplementerModel } from 'src/app/models/implementers';
import { AporteEi } from 'src/app/models/aportes-ei';
import { ImplementersService } from 'src/app/services/implementers/implementers.service';
import { ImplementadoraFormulario } from '../../implementadoras/formulario';

@Component({
  selector: 'app-aporte-ei-drawer',
  imports: [CommonModule, FormsModule, MatButtonModule, MatIconModule, ImplementadoraFormulario],
  templateUrl: './aporte-ei-drawer.html',
  styleUrl: './aporte-ei-drawer.scss',
})
export class AporteEiDrawer {
  @Output() readonly agregar = new EventEmitter<AporteEi>();
  @Output() readonly cerrar = new EventEmitter<void>();
  private readonly service = inject(ImplementersService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly destroyRef = inject(DestroyRef);
  nit = '';
  nombre = '';
  resultados: ImplementerModel[] = [];
  seleccionada: ImplementerModel | null = null;
  monto: number | null = null;
  buscando = false;
  sinResultados = false;
  creando = false;
  guardando = false;
  nuevaEntidad = new ImplementerModel();

  limpiar(): void {
    this.resultados = [];
    this.seleccionada = null;
    this.monto = null;
    this.sinResultados = false;
  }

  buscar(form: NgForm): void {
    if (this.buscando) return;
    if (form.invalid || (!this.nit.trim() && !this.nombre.trim())) {
      form.control.markAllAsTouched();
      this.snackBar.open('Ingrese un NIT válido o el nombre/acrónimo de la entidad', 'Cerrar');
      return;
    }
    this.limpiar();
    this.buscando = true;
    this.service
      .buscar(this.nit, this.nombre)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: rows => {
          this.resultados = rows;
          this.sinResultados = rows.length === 0;
          this.buscando = false;
          if (rows.length === 1) this.seleccionar(rows[0]);
          this.cdr.markForCheck();
        },
        error: () => {
          this.buscando = false;
          this.snackBar.open('No fue posible buscar la entidad. Intente nuevamente.', 'Cerrar');
          this.cdr.markForCheck();
        },
      });
  }

  seleccionar(entidad: ImplementerModel): void {
    this.seleccionada = entidad;
    this.monto = null;
  }

  crear(): void {
    if (!this.sinResultados) return;
    this.nuevaEntidad = new ImplementerModel({
      name: this.nombre.trim(),
      identification_number: this.nit.trim() || null,
      is_international: false,
      type_id: null,
    });
    this.creando = true;
  }

  guardarEntidad(entidad: ImplementerModel): void {
    if (this.guardando) return;
    this.guardando = true;
    this.service
      .saveImplementers(entidad)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: response => {
          this.guardando = false;
          if (!response.solicitud_exitosa || !response.identity) {
            this.snackBar.open(response.mensaje || 'No fue posible crear la entidad', 'Cerrar');
          } else {
            const creada = new ImplementerModel({ ...entidad, id: response.identity });
            this.resultados = [creada];
            this.seleccionar(creada);
            this.creando = false;
            this.sinResultados = false;
            this.snackBar.open('Entidad creada correctamente', 'Cerrar', { duration: 3000 });
          }
          this.cdr.markForCheck();
        },
        error: (error: HttpErrorResponse) => {
          this.guardando = false;
          this.snackBar.open(error.error?.mensaje || 'No fue posible crear la entidad', 'Cerrar');
          this.cdr.markForCheck();
        },
      });
  }

  agregarAporte(form: NgForm): void {
    const entidad = this.seleccionada;
    if (
      !entidad?.id ||
      form.invalid ||
      this.monto === null ||
      !Number.isSafeInteger(this.monto) ||
      this.monto <= 0
    ) {
      form.control.markAllAsTouched();
      this.snackBar.open(
        'Seleccione una entidad e ingrese un aporte entero mayor que cero',
        'Cerrar'
      );
      return;
    }
    this.agregar.emit({
      implementer_id: entidad.id,
      complementary_value: this.monto,
      name: entidad.name ?? '',
      acronym: entidad.acronym ?? '',
      identification_number: entidad.identification_number,
    });
  }
}
