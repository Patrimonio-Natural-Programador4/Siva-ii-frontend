import { CommonModule } from '@angular/common';
import { Component, EventEmitter, inject, OnInit, Output } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MtxDrawerRef } from '@ng-matero/extensions/drawer';

import { EvaluacionCapacidadesService } from 'src/app/services/evaluacion-capacidades/evaluacion-capacidades.service';
import { TiposDocumentoAcuerdosService } from 'src/app/services/aprobacion-documentos/tipos-documento-acuerdos.service';
@Component({
  selector: 'app-evaluacion-capacidades-documento-asociado',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
  ],
  templateUrl: './evaluacion-capacidades-documento-asociado.html',
  styleUrl: './evaluacion-capacidades-documento-asociado.scss',
})
export class EvaluacionCapacidadesDocumentoAsociado implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly tiposService = inject(TiposDocumentoAcuerdosService);
  private readonly service = inject(EvaluacionCapacidadesService);
  private readonly snackBar = inject(MatSnackBar);
  public readonly drawerRef = inject(MtxDrawerRef<EvaluacionCapacidadesDocumentoAsociado>);

  @Output() documentoAgregado$ = new EventEmitter<void>();
  guidEvaluacion!: string;
  isSaving = false;
  fileName = '';
  selectedFile: File | null = null;
  readonly maxFileSize = 2 * 1024 * 1024 * 1024;
  readonly allowedExtensions = ['.pdf', '.xlsx', '.jpg', '.png', '.bmp'];

  tiposDocumento: any[] = [];
  private _documentoEditar: any = null;

  set documentoEditar(documento: any) {
    /*
    this._documentoEditar = documento;
    if (documento) {
      this.form.patchValue({
        documents_types_agreements_id: documento.documents_types_agreements_id,
        observations: documento.observations,
      });
    }*/
    this._documentoEditar = documento;
    if (documento) {
      this.form.patchValue({
        documents_types_agreements_id: documento.documents_types_agreements_id,
        observations: documento.observations,
      });
      this.bloquearTipoAdjunto();
    }
  }

  get documentoEditar(): any {
    return this._documentoEditar;
  }
  get esEdicion(): boolean {
    return !!this._documentoEditar;
  }
  ngOnInit(): void {
    this.bloquearTipoAdjunto();

    this.tiposService.getTipoDocAcuerdos().subscribe({
      next: tipos => (this.tiposDocumento = tipos),
      error: () => this.snackBar.open('Error al cargar tipos de documento', '', { duration: 3000 }),
    });
  }

  private bloquearTipoAdjunto(): void {
    if (this.esEdicion) {
      this.form.get('documents_types_agreements_id')?.disable({ emitEvent: false });
    }

    this.tiposService.getTipoDocAcuerdos().subscribe({
      next: tipos => {
        this.tiposDocumento = tipos;
      },
      error: () => {
        this.snackBar.open('Error al cargar tipos de documento', '', { duration: 3000 });
      },
    });
  }

  form: FormGroup = this.fb.group({
    documents_types_agreements_id: [null, [Validators.required]],
    observations: ['', [Validators.required, Validators.maxLength(500)]],
  });

  onFileSelected(event: Event): void {
    const input = event.target;
    if (!(input instanceof HTMLInputElement)) {
      return;
    }
    this.selectedFile = null;
    this.fileName = '';
    const file = input.files?.[0];
    if (file) {
      const extension = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
      if (!this.allowedExtensions.includes(extension)) {
        input.value = '';
        this.snackBar.open('Solo se permiten archivos PDF, XLSX, JPG, PNG y BMP', '', {
          duration: 3000,
        });
        return;
      }
      if (file.size > this.maxFileSize) {
        input.value = '';
        this.snackBar.open('El archivo no debe pesar más de 2 GB', '', { duration: 3000 });
        return;
      }
      this.fileName = file.name;
      this.selectedFile = file;
    }
  }

  guardar(): void {
    if (this.isSaving) {
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const idDocumento: number | null = this.documentoEditar?.id ?? null;

    // El archivo solo es obligatorio al crear
    if (!idDocumento && !this.selectedFile) {
      this.snackBar.open('Debe seleccionar un archivo', '', { duration: 3000 });
      return;
    }

    this.isSaving = true;
    const formValue = this.form.getRawValue(); // incluye el select deshabilitado

    const payload = new FormData();
    payload.append(
      'documents_types_agreements_id',
      String(formValue.documents_types_agreements_id)
    );
    payload.append('observations', formValue.observations);

    // Solo se envía el archivo si el usuario seleccionó uno
    if (this.selectedFile) {
      payload.append('archivo', this.selectedFile, this.fileName);
    }

    const peticion$ = idDocumento
      ? this.service.editarDocumentoAsociado(this.guidEvaluacion, idDocumento, payload)
      : this.service.subirDocumentoAsociado(this.guidEvaluacion, payload);

    peticion$.subscribe({
      next: res => {
        this.isSaving = false;
        if (res.solicitud_exitosa) {
          this.snackBar.open(
            idDocumento ? 'Documento editado exitosamente' : 'Documento guardado exitosamente',
            '',
            { duration: 3000 }
          );
          this.documentoAgregado$.emit();
          this.drawerRef.dismiss(true);
        } else {
          this.snackBar.open(res.mensaje || 'Ocurrió un error al guardar', '', { duration: 3000 });
        }
      },
      error: error => {
        this.isSaving = false;
        const detail = error.error?.detail;
        this.snackBar.open(
          typeof detail === 'string' ? detail : 'Ocurrió un error al cargar el documento',
          '',
          { duration: 5000 }
        );
      },
    });
  }

  cerrar(): void {
    this.drawerRef.dismiss();
  }
}
