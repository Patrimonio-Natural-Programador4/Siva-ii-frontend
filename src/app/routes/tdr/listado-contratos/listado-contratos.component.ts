import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  OnInit,
  inject,
  viewChild,
} from '@angular/core';
import { animate, state, style, transition, trigger } from '@angular/animations';
import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { Router } from '@angular/router';
import { PageHeader } from '@shared';
import { ContractListSP, ContractTotals } from 'src/app/models/contracts';
import { ContractsService } from 'src/app/services/contracts.service';

@Component({
  selector: 'app-listado-contratos',
  templateUrl: './listado.html',
  styleUrl: './listado.scss',
  imports: [
    PageHeader,
    MatCardModule,
    MatButtonModule,
    MatCheckboxModule,
    MatIconModule,
    MatPaginatorModule,
    MatTableModule,
    DatePipe,
    CurrencyPipe,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    CommonModule,
    FormsModule,
    MatMenuModule,
  ],
  animations: [
    trigger('detailExpand', [
      state('collapsed,void', style({ height: '0px', minHeight: '0' })),
      state('expanded', style({ height: '*' })),
      transition('expanded <=> collapsed', animate('225ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
    ]),
  ],
})
export class ListarContratos implements OnInit, AfterViewInit {
  private readonly router = inject(Router);
  readonly paginator = viewChild(MatPaginator);
  private readonly service = inject(ContractsService);
  private readonly cdr = inject(ChangeDetectorRef);

  readonly columnasDisponibles: { key: string; label: string }[] = [
    { key: 'vigencia', label: 'Vigencia' },
    { key: 'tipo_programa_compra', label: 'Tipo | Programa | Contratación' },
    { key: 'year', label: 'Año' },
    { key: 'pillar_name', label: 'Pilar' },
    { key: 'expense_category_name', label: 'Categoría de gasto' },
    { key: 'released_resource', label: 'Recurso liberado' },
    { key: 'initial_value', label: 'Valor contrato' },
    { key: 'total_adition', label: 'Total adiciones' },
    { key: 'last_dibursement', label: 'Último desembolso' },
    { key: 'dibursement_value', label: 'Valor desembolso' },
    { key: 'accumulated_value', label: 'Valor ejecutado' },
    { key: 'settle_value', label: 'Valor comprometido' },
    { key: 'remaining_value', label: 'Valor por ejecutar' },
    { key: 'final_value', label: 'Valor total' },
    { key: 'subscription_date', label: 'Fecha suscripción' },
    { key: 'policy_date', label: 'Fecha póliza' },
    { key: 'final_date', label: 'Fecha final' },
    { key: 'early_settlement_date', label: 'Terminación anticipada' },
    { key: 'monthly_time', label: 'Duración mensual' },
    { key: 'final_duration', label: 'Duración final' },
    { key: 'policy_approval', label: 'Póliza aprobada' },
    { key: 'sharepoint_code_new', label: 'Código SharePoint' },
    { key: 'observations', label: 'Observaciones' },
  ];

  readonly columnasPorDefecto = [
    'vigencia',
    'tipo_programa_compra',
    'year',
    'pillar_name',
    'released_resource',
    'initial_value',
    'total_adition',
    'last_dibursement',
    'dibursement_value',
    'accumulated_value',
    'settle_value',
    'remaining_value',
    'final_value',
  ];

  private readonly storageKey = 'contratos_columnas';

  columnasVisibles: string[] = [];
  columnasContrato: string[] = [];

  readonly pageSizeOptions = [20];
  pageSize = 20;
  contratos: ContractListSP[] = [];
  total = 0;
  page = 1;
  currentPage = 0;
  filtrobusqueda = '';
  expandedId: number | null = null;
  listadosFiltros: any = null;

  id_tipos: number[] = [];
  id_programas: number[] = [];
  id_pilares: number[] = [];
  id_categorias_gasto: number[] = [];
  id_tipos_compra: number[] = [];
  anios: number[] = [];

  toggleFila(element: ContractListSP): void {
    this.expandedId = this.expandedId === element.id ? null : element.id;
  }

  estaExpandido(element: ContractListSP): boolean {
    return this.expandedId === element.id;
  }

  totalesGenerales: ContractTotals = {
    valor_contrato: 0,
    valor_ejecutado: 0,
    valor_por_ejecutar: 0,
  };

  get totalesPagina(): ContractTotals {
    const sum = (fn: (c: ContractListSP) => number) =>
      this.contratos.reduce((acc, c) => acc + (fn(c) || 0), 0);
    return {
      valor_contrato: sum(c => Number(c.value ?? 0)),
      valor_ejecutado: sum(c => Number(c.accumulated_value ?? 0)),
      valor_por_ejecutar: sum(c => Number(c.remaining_value ?? 0)),
    };
  }

  /** Valor Total = Valor por ejecutar + Valor ejecutado; si no hay valor por ejecutar => 0 ("-"). */
  calcularValorTotal(element: ContractListSP): number {
    const porEjecutar = Number(element.remaining_value ?? 0) || 0;
    if (porEjecutar <= 0) {
      return 0;
    }
    const ejecutado = Number(element.accumulated_value ?? 0) || 0;
    return porEjecutar + ejecutado;
  }

  obtenerValorComprometido(element: ContractListSP): number {
    return Number(element.apropiado_contrato ?? element.settle_value ?? 0) || 0;
  }

  ngOnInit(): void {
    this.cargarColumnas();
    this.getListadosFiltros();
    this.getContratos();
  }

  cargarColumnas(): void {
    try {
      const guardadas = JSON.parse(localStorage.getItem(this.storageKey) ?? 'null');
      const validas = this.columnasDisponibles.map(c => c.key);
      this.columnasVisibles = Array.isArray(guardadas)
        ? guardadas.filter((k: string) => validas.includes(k))
        : [...this.columnasPorDefecto];
    } catch {
      this.columnasVisibles = [...this.columnasPorDefecto];
    }
    this.actualizarColumnas();
  }

  esVisible(key: string): boolean {
    return this.columnasVisibles.includes(key);
  }

  toggleColumna(key: string): void {
    this.columnasVisibles = this.esVisible(key)
      ? this.columnasVisibles.filter(k => k !== key)
      : [...this.columnasVisibles, key];
    this.actualizarColumnas();
  }

  restablecerColumnas(): void {
    this.columnasVisibles = [...this.columnasPorDefecto];
    this.actualizarColumnas();
  }

  actualizarColumnas(): void {
    const visibles = this.columnasDisponibles.filter(c => this.esVisible(c.key)).map(c => c.key);
    this.columnasContrato = ['code', ...visibles, 'acciones'];
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.columnasVisibles));
    } catch (error) {
      console.warn('No se pudo guardar la configuración de columnas:', error);
    }
  }

  getListadosFiltros(): void {
    this.service.getListadosFiltros().subscribe({
      next: response => {
        this.listadosFiltros = response;
        this.cdr.detectChanges();
      },
      error: error => console.error('Error fetching listados de contratos:', error),
    });
  }

  filtroText(newValue: any): void {
    this.filtrobusqueda = newValue;
    this.aplicarFiltro();
  }

  aplicarFiltro(): void {
    this.currentPage = 0;
    this.page = 1;
    const paginator = this.paginator();
    if (paginator) {
      paginator.firstPage();
    }
    this.filtrarDatos();
  }

  getContratos(): void {
    this.aplicarFiltro();
  }

  ngAfterViewInit(): void {
    const paginator = this.paginator();
    if (paginator) {
      // Paginator initialized
    }
  }

  limpiarFiltros(): void {
    this.filtrobusqueda = '';
    this.id_tipos = [];
    this.id_programas = [];
    this.id_pilares = [];
    this.id_categorias_gasto = [];
    this.id_tipos_compra = [];
    this.anios = [];
    this.aplicarFiltro();
  }

  pageChange(event: any): void {
    this.page = event.pageIndex + 1;
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
    this.filtrarDatos();
  }

  filtrarDatos(): void {
    this.service
      .getContracts(
        this.currentPage + 1,
        this.pageSize,
        this.filtrobusqueda,
        this.anios,
        this.id_tipos,
        this.id_pilares,
        this.id_programas,
        this.id_categorias_gasto,
        this.id_tipos_compra
      )
      .subscribe({
        next: response => {
          const items = response.items ?? [];
          this.contratos = items;
          this.totalesGenerales = response.totales_generales ?? this.totalesGenerales;
          this.total =
            items.length > 0 ? (items[0].total_registros ?? items[0].total_records ?? 0) : 0;
          this.cdr.detectChanges();
        },
        error: error => {
          console.error('Error fetching contracts:', error);
        },
      });
  }

  verDetalle(id: number | null): void {
    if (id) {
      console.log('Ver detalle contrato:', id);
    }
  }
}
