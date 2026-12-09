import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  EventEmitter,
  OnInit,
  Output,
  inject,
  viewChild,
} from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { NgSelectModule } from '@ng-select/ng-select';
import { forkJoin } from 'rxjs';
import { AcquisitionsListSP } from 'src/app/models/acquisitions';
import { ActividadFuente, AporteFpn } from 'src/app/models/fuentes';
import { PidModel } from 'src/app/models/pids';
import { FuentesService } from 'src/app/services/fuentes/fuentes.service';
import { PidsService } from 'src/app/services/pids/pids.service';

@Component({
  selector: 'app-fuentes',
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatIconModule,
    MatPaginatorModule,
    MatTableModule,
    NgSelectModule,
  ],
  templateUrl: './fuentes.html',
  styleUrl: './fuentes.scss',
})
export class Fuentes implements OnInit, AfterViewInit {
  @Output() readonly agregar = new EventEmitter<AporteFpn>();
  @Output() readonly cerrar = new EventEmitter<void>();
  private readonly service = inject(FuentesService);
  private readonly pidsService = inject(PidsService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly cdr = inject(ChangeDetectorRef);
  readonly paginator = viewChild(MatPaginator);
  readonly tabla = new MatTableDataSource<AcquisitionsListSP>([]);
  readonly columnas = ['seleccion', 'id', 'pid', 'pilar', 'actividad', 'nombre', 'por_apropiar'];
  actividades: (ActividadFuente & { label: string })[] = [];
  pids: PidModel[] = [];
  actividadId: number | null = null;
  pidId: number | null = null;
  seleccionada: AcquisitionsListSP | null = null;
  monto: number | null = null;
  cargandoCatalogos = false;
  catalogosCargados = false;
  buscando = false;
  busquedaRealizada = false;

  ngOnInit(): void {
    this.cargarCatalogos();
  }

  ngAfterViewInit(): void {
    this.tabla.paginator = this.paginator() ?? null;
  }

  cargarCatalogos(): void {
    this.cargandoCatalogos = true;
    forkJoin({
      actividades: this.service.getActividades(),
      pids: this.pidsService.getPids(),
    }).subscribe({
      next: result => {
        this.actividades = result.actividades.map(item => ({
          ...item,
          label: `${item.code} - ${item.description ?? ''}`,
        }));
        this.pids = result.pids;
        this.catalogosCargados = true;
        this.cargandoCatalogos = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.cargandoCatalogos = false;
        this.snackBar.open('No fue posible cargar las actividades y los PID', 'Cerrar');
        this.cdr.markForCheck();
      },
    });
  }

  limpiarResultados(): void {
    this.tabla.data = [];
    this.seleccionada = null;
    this.monto = null;
    this.busquedaRealizada = false;
  }

  buscar(): void {
    if (this.buscando) return;
    if (!this.actividadId && !this.pidId) {
      this.snackBar.open('Seleccione al menos una actividad o un PID', 'Cerrar', {
        duration: 4000,
      });
      return;
    }
    this.limpiarResultados();
    this.buscando = true;
    this.service.buscar(this.actividadId, this.pidId).subscribe({
      next: rows => {
        console.log(rows);
        this.tabla.data = rows;
        this.tabla.paginator?.firstPage();
        this.busquedaRealizada = true;
        this.buscando = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.buscando = false;
        this.snackBar.open('No fue posible consultar las adquisiciones', 'Cerrar');
        this.cdr.markForCheck();
      },
    });
  }

  seleccionar(row: AcquisitionsListSP): void {
    this.seleccionada = row;
    this.monto = null;
  }

  nombrePid(id: number | null | undefined): string {
    return this.pids.find(pid => pid.id === id)?.name ?? String(id ?? '');
  }

  get maximo(): number {
    return Number(this.seleccionada?.appropriate_pending ?? 0);
  }

  agregarAporte(form: NgForm): void {
    const row = this.seleccionada;
    if (!row?.id || !row.pid_id || !row.activity_id) {
      this.snackBar.open('Seleccione una adquisición con PID y actividad', 'Cerrar');
      return;
    }
    if (
      form.invalid ||
      !Number.isSafeInteger(this.monto) ||
      this.monto === null ||
      this.monto <= 0 ||
      this.monto > this.maximo
    ) {
      form.control.markAllAsTouched();
      this.snackBar.open(
        'Ingrese un aporte entero mayor que cero y no superior al valor por apropiar',
        'Cerrar',
        { duration: 5000 }
      );
      return;
    }
    this.agregar.emit({
      adquisition_id: row.id,
      pid_id: row.pid_id,
      activity_id: row.activity_id,
      complementary_value: this.monto,
      pid_name: this.nombrePid(row.pid_id),
      pillar_name: row.pillar_name,
      activity_code: row.activity_code,
      detail: row.detail,
    });
  }
}
