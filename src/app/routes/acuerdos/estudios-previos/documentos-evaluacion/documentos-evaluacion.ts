import { ChangeDetectorRef, Component, DestroyRef, Input, OnChanges, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { finalize, Subscription } from 'rxjs';
import { DocumentoAsociadoEvaluacionCapacidades } from 'src/app/models/documento-asociado-evaluacion-capacidades';
import { EvaluacionCapacidadesService } from 'src/app/services/evaluacion-capacidades/evaluacion-capacidades.service';

@Component({
  selector: 'app-documentos-evaluacion',
  imports: [MatButtonModule, MatIconModule],
  templateUrl: './documentos-evaluacion.html',
})
export class DocumentosEvaluacion implements OnChanges {
  @Input() evaluacionGuid?: string | null;

  private readonly service = inject(EvaluacionCapacidadesService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly destroyRef = inject(DestroyRef);
  private solicitud?: Subscription;

  documentos: DocumentoAsociadoEvaluacionCapacidades[] = [];
  cargando = false;
  error = false;

  ngOnChanges(): void {
    this.cargar();
  }

  cargar(): void {
    this.solicitud?.unsubscribe();
    this.documentos = [];
    this.error = false;
    this.cargando = false;
    if (!this.evaluacionGuid) return;

    this.cargando = true;
    this.solicitud = this.service
      .getDocumentosAsociados(this.evaluacionGuid)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: documentos => {
          this.documentos = documentos;
          this.cargando = false;
          this.cdr.markForCheck();
        },
        error: () => {
          this.error = true;
          this.cargando = false;
          this.cdr.markForCheck();
        },
      });
  }

  esPdf(nombre?: string): boolean {
    return /\.pdf$/i.test(nombre ?? '');
  }

  ver(documento: DocumentoAsociadoEvaluacionCapacidades): void {
    if (!this.evaluacionGuid || !documento.id) return;
    const ventana = window.open('', '_blank');
    if (!ventana) {
      this.snackBar.open('El navegador bloqueó la ventana del PDF', '', { duration: 3000 });
      return;
    }
    let abierto = false;
    this.service
      .obtenerArchivoAsociado(this.evaluacionGuid, documento.id)
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => {
          if (!abierto) ventana.close();
        })
      )
      .subscribe({
        next: blob => {
          const url = URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }));
          ventana.location.href = url;
          abierto = true;
          setTimeout(() => URL.revokeObjectURL(url), 60000);
        },
        error: () => {
          this.snackBar.open('No se pudo abrir el PDF', '', { duration: 3000 });
        },
      });
  }

  descargar(documento: DocumentoAsociadoEvaluacionCapacidades): void {
    if (!this.evaluacionGuid || !documento.id) return;
    this.service
      .obtenerArchivoAsociado(this.evaluacionGuid, documento.id, true)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: blob => {
          const url = URL.createObjectURL(blob);
          const enlace = document.createElement('a');
          enlace.href = url;
          enlace.download = documento.attachment_name || 'documento';
          enlace.click();
          URL.revokeObjectURL(url);
        },
        error: () =>
          this.snackBar.open('No se pudo descargar el documento', '', { duration: 3000 }),
      });
  }
}
