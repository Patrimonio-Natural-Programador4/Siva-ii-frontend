import { Component, EventEmitter, Input, OnInit, Output, inject } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin } from 'rxjs';
import { ImplementerModel } from 'src/app/models/implementers';
import { ImplementersService } from 'src/app/services/implementers/implementers.service';

@Component({
  selector: 'app-implementadora-formulario',
  templateUrl: './formulario.html',
  imports: [FormsModule, MatButtonModule],
})
export class ImplementadoraFormulario implements OnInit {
  @Input({ required: true }) implementadora!: ImplementerModel;
  @Input() guardando = false;
  @Output() readonly guardar = new EventEmitter<ImplementerModel>();
  @Output() readonly cancelar = new EventEmitter<void>();
  private readonly service = inject(ImplementersService);
  private readonly snackBar = inject(MatSnackBar);
  tiposDocumento: { id: number; name: string }[] = [];
  tiposImplementadora: { id: number; name: string }[] = [];
  catalogosCargados = false;

  ngOnInit(): void {
    forkJoin({
      documentos: this.service.getDocumentTypes(),
      implementadoras: this.service.getImplementerTypes(),
    }).subscribe({
      next: result => {
        this.tiposDocumento = result.documentos;
        this.tiposImplementadora = result.implementadoras;
        this.catalogosCargados = true;
      },
      error: () =>
        this.snackBar.open(
          'No fue posible cargar los tipos de documento e implementadora',
          'Cerrar'
        ),
    });
  }

  enviar(form: NgForm): void {
    if (form.invalid || !this.catalogosCargados || this.guardando) {
      form.control.markAllAsTouched();
      return;
    }
    this.guardar.emit(
      new ImplementerModel({
        ...this.implementadora,
        identification_number:
          this.implementadora.identification_number === ''
            ? null
            : this.implementadora.identification_number,
      })
    );
  }
}
