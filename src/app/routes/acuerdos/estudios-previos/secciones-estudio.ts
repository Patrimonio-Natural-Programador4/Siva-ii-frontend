import { ChangeDetectorRef, DestroyRef, Directive, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MtxDrawer } from '@ng-matero/extensions/drawer';
import {
  ActividadEstudio,
  ObjetivoEstudio,
  ProductoEstudio,
  ProductosFormData,
} from 'src/app/models/agreements-products';
import {
  DesembolsoEstudio,
  DesembolsoFormData,
  EstadoDesembolso,
  productosParaDesembolso,
} from 'src/app/models/desembolsos-estudio';
import { PreviousStudiesModel } from 'src/app/models/estudios-previos';
import { EstudiosPreviosService } from 'src/app/services/estudios-previos/estudios-previos.service';
import { ProductosForm } from './productos-form/productos-form';
import { DesembolsosForm } from './desembolsos-form/desembolsos-form';

@Directive()
export abstract class SeccionesEstudio {
  protected readonly EstudiosPreviosService = inject(EstudiosPreviosService);
  protected readonly drawer = inject(MtxDrawer);
  protected readonly destroyRef = inject(DestroyRef);
  protected readonly changeDetectorRef = inject(ChangeDetectorRef);
  protected readonly snackBar = inject(MatSnackBar);

  abstract estuPreviosData: PreviousStudiesModel;
  estadosDesembolso: EstadoDesembolso[] = [];
  cargandoEstadosDesembolso = false;
  errorEstadosDesembolso = false;

  agregarObjetivo(): void {
    this.abrirProducto({ tipo: 'objetivo' }, registro => {
      const objetivos = this.estuPreviosData.objetivos ?? [];
      const siguiente =
        Math.max(
          0,
          ...objetivos.map(objetivo =>
            /^\d+$/.test(objetivo.code ?? '') ? Number(objetivo.code) : 0
          )
        ) + 1;
      this.estuPreviosData.objetivos = [
        ...objetivos,
        { ...registro, code: String(siguiente), actividades: [] },
      ];
    });
  }

  agregarActividad(objetivo: ObjetivoEstudio): void {
    this.abrirProducto(
      { tipo: 'actividad', padre: `${objetivo.code ?? ''} - ${objetivo.product ?? ''}` },
      registro => {
        objetivo.actividades = [...objetivo.actividades, { ...registro, productos: [] }];
      }
    );
  }

  editarObjetivo(objetivo: ObjetivoEstudio): void {
    this.abrirProducto({ tipo: 'objetivo', registro: objetivo }, registro => {
      objetivo.product = registro.product;
      objetivo.modificar = true;
    });
  }

  editarActividad(objetivo: ObjetivoEstudio, actividad: ActividadEstudio): void {
    this.abrirProducto(
      {
        tipo: 'actividad',
        padre: `${objetivo.code ?? ''} - ${objetivo.product ?? ''}`,
        registro: actividad,
      },
      registro => {
        actividad.code = registro.code;
        actividad.product = registro.product;
        actividad.modificar = true;
      }
    );
  }

  agregarProducto(actividad: ActividadEstudio): void {
    this.abrirProducto(
      {
        tipo: 'producto',
        padre: `${actividad.code ?? ''} - ${actividad.product ?? ''}`,
        codigosExistentes: actividad.productos.map(producto => producto.code),
      },
      registro => {
        actividad.productos = [
          ...actividad.productos,
          { ...registro, client_id: crypto.randomUUID() },
        ];
      }
    );
  }

  editarProducto(actividad: ActividadEstudio, producto: ProductoEstudio): void {
    this.abrirProducto(
      {
        tipo: 'producto',
        registro: producto,
        padre: `${actividad.code ?? ''} - ${actividad.product ?? ''}`,
        codigosExistentes: actividad.productos
          .filter(actual => actual !== producto)
          .map(actual => actual.code),
      },
      registro => {
        Object.assign(producto, {
          code: registro.code,
          product: registro.product,
          unit_measure: registro.unit_measure,
          quantity: registro.quantity,
          expected_fulfillment_date: registro.expected_fulfillment_date,
          value: registro.value,
          observations: registro.observations,
          modificar: true,
        });
      }
    );
  }

  listarEstadosDesembolso(): void {
    this.cargandoEstadosDesembolso = true;
    this.errorEstadosDesembolso = false;
    this.EstudiosPreviosService.getEstadosDesembolso()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: estados => {
          this.estadosDesembolso = estados;
          this.cargandoEstadosDesembolso = false;
          this.errorEstadosDesembolso = estados.length === 0;
          if (!estados.length) {
            this.snackBar.open('No hay estados de desembolso configurados.', '', {
              duration: 4000,
            });
          }
          this.changeDetectorRef.markForCheck();
        },
        error: () => {
          this.cargandoEstadosDesembolso = false;
          this.errorEstadosDesembolso = true;
          this.snackBar.open('Error al cargar los estados de desembolso.', '', { duration: 4000 });
          this.changeDetectorRef.markForCheck();
        },
      });
  }

  agregarDesembolso(desembolso?: DesembolsoEstudio): void {
    const data: DesembolsoFormData = {
      productos: productosParaDesembolso(
        this.estuPreviosData.objetivos ?? [],
        (this.estuPreviosData.desembolsos ?? []).filter(registro => registro !== desembolso)
      ),
      estados: this.estadosDesembolso,
      desembolso,
    };
    const drawerRef = this.drawer.open<DesembolsosForm, DesembolsoFormData, DesembolsoEstudio>(
      DesembolsosForm,
      { position: 'right', width: '760px', maxWidth: '100vw', data }
    );
    drawerRef
      .afterDismissed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(registro => {
        if (registro) {
          this.estuPreviosData.desembolsos = desembolso
            ? (this.estuPreviosData.desembolsos ?? []).map(actual =>
                actual === desembolso ? registro : actual
              )
            : [...(this.estuPreviosData.desembolsos ?? []), registro];
          this.changeDetectorRef.markForCheck();
        }
      });
  }

  get totalDesembolsos(): number {
    return (
      (this.estuPreviosData.desembolsos ?? []).reduce(
        (total, desembolso) => total + Math.round(Number(desembolso.value) * 100),
        0
      ) / 100
    );
  }

  nombreEstadoDesembolso(id: number | null): string {
    return this.estadosDesembolso.find(estado => estado.id === id)?.name ?? String(id ?? '');
  }

  productosDesembolso(
    desembolso: DesembolsoEstudio
  ): { key: string; producto: ProductoEstudio | undefined }[] {
    const productos = new Map(
      (this.estuPreviosData.objetivos ?? []).flatMap(objetivo =>
        objetivo.actividades.flatMap(actividad =>
          actividad.productos.map(
            producto =>
              [producto.id ? `id:${producto.id}` : `new:${producto.client_id}`, producto] as const
          )
        )
      )
    );
    return desembolso.product_keys.map(key => ({ key, producto: productos.get(key) }));
  }

  private abrirProducto(
    data: ProductosFormData,
    agregar: (registro: ProductoEstudio) => void
  ): void {
    const drawerRef = this.drawer.open<ProductosForm, ProductosFormData, ProductoEstudio>(
      ProductosForm,
      { position: 'right', width: '560px', maxWidth: '100vw', data }
    );
    drawerRef
      .afterDismissed()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(registro => {
        if (registro) {
          agregar(registro);
          this.changeDetectorRef.markForCheck();
        }
      });
  }
}
