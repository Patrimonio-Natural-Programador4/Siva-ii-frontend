import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, input, output } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { catchError, of } from 'rxjs';
import { AgreementCoreModel } from 'src/app/models/agreement-core';
import { CoreCategoryModel } from 'src/app/models/core-category';
import { CoreCategoryService } from 'src/app/services/core-category.service';
@Component({
  selector: 'app-estudios-previos-nucleos',
  imports: [FormsModule, DecimalPipe],
  templateUrl: './estudios-previos-nucleos.html',
  styleUrl: './estudios-previos-nucleos.scss',
})
export class EstudiosPreviosNucleos {
  readonly cores = input<AgreementCoreModel[]>([]);
  readonly disabled = input(false);
  readonly coresChange = output<AgreementCoreModel[]>();

  // Núcleos disponibles
  readonly categorias = toSignal(
    inject(CoreCategoryService)
      .getCoreCategories()
      .pipe(
        catchError(e => {
          console.error(e);
          return of([] as CoreCategoryModel[]);
        })
      ),
    { initialValue: [] as CoreCategoryModel[] }
  );

  // Suma de porcentajes
  readonly total = computed(() =>
    this.cores().reduce((t, c) => t + (Number(c.porcentages_core) || 0), 0)
  );

  buscar(id: number): AgreementCoreModel | undefined {
    return this.cores().find(c => c.core_category_id === id);
  }

  // Marcar o desmarcar un núcleo
  alternar(id: number, marcado: boolean): void {
    const resto = this.cores().filter(c => c.core_category_id !== id);
    this.coresChange.emit(
      marcado ? [...resto, { core_category_id: id, porcentages_core: null }] : resto
    );
  }

  // Cambiar el porcentaje
  cambiar(id: number, valor: number | null): void {
    this.coresChange.emit(
      this.cores().map(c => (c.core_category_id === id ? { ...c, porcentages_core: valor } : c))
    );
  }
}
