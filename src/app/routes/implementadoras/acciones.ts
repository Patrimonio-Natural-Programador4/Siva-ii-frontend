import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, Router } from '@angular/router';
import { PageHeader } from '@shared';
import { ImplementerModel } from 'src/app/models/implementers';
import { ImplementersService } from 'src/app/services/implementers/implementers.service';
import { ImplementadoraFormulario } from './formulario';

@Component({
  selector: 'app-acciones-implementadoras',
  templateUrl: './acciones.html',
  imports: [PageHeader, MatCardModule, ImplementadoraFormulario],
})
export class AccionesImplementadoras implements OnInit {
  private readonly service = inject(ImplementersService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  implementadora = new ImplementerModel({ is_international: false, type_id: null });
  id: number | null = null;
  loading = false;
  saving = false;
  loadFailed = false;

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;
    this.id = Number(id);
    if (!Number.isSafeInteger(this.id) || this.id <= 0) {
      this.loadFailed = true;
      this.snackBar.open('Identificador de implementadora inválido', 'Cerrar');
      return;
    }
    this.loading = true;
    this.service.getImplementersById(this.id).subscribe({
      next: item => {
        this.implementadora = new ImplementerModel(item);
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.loadFailed = true;
        this.snackBar.open('No fue posible cargar la implementadora', 'Cerrar');
      },
    });
  }

  guardar(item: ImplementerModel): void {
    if (this.saving) return;
    this.saving = true;
    const request = this.id
      ? this.service.updateImplementers(item)
      : this.service.saveImplementers(item);
    request.subscribe({
      next: result => {
        this.saving = false;
        this.snackBar.open(result.mensaje || 'Operación completada', 'Cerrar', { duration: 4000 });
        if (result.solicitud_exitosa) this.volver();
      },
      error: (error: HttpErrorResponse) => {
        this.saving = false;
        this.snackBar.open(
          error.error?.mensaje || 'No fue posible guardar la implementadora',
          'Cerrar'
        );
      },
    });
  }

  volver(): void {
    void this.router.navigate(['/implementadoras/listar']);
  }
}
