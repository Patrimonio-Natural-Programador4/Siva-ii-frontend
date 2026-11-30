import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  OnInit,
  TemplateRef,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import {
  MatDialogRef,
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialog,
} from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';

import { filter, switchMap } from 'rxjs';

import { TipoDocumentoAcuerdoModel } from 'src/app/models/tipos-documento-acuerdos';
import { TiposDocumentoAcuerdosService as tipodocacuser } from 'src/app/services/aprobacion-documentos/tipos-documento-acuerdos.service';

import { TiposDocumentoAcuerdoFormulario } from '../tipos-documento-acuerdo-formulario/tipos-documento-acuerdo-formulario';

@Component({
  selector: 'app-tipos-documento-acuerdo-tabla',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    MatCardModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatPaginatorModule,
    MatTableModule,
    MatDialogModule,
  ],
  templateUrl: './tipos-documento-acuerdo-tabla.html',
  styleUrl: './tipos-documento-acuerdo-tabla.scss',
})
export class TiposDocumentoAcuerdoTabla implements OnInit, AfterViewInit {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly tiposDocAcuService = inject(tipodocacuser);
  readonly paginator = viewChild(MatPaginator);
  readonly confirmarEliminarTpl = viewChild.required<TemplateRef<unknown>>('confirmarEliminar');

  readonly displayedColumns = [
    'id',
    'code',
    'description',
    'template',
    'number',
    // 'template_path',
    'is_required',
    'documents_approval_id',
    'acciones',
  ];

  readonly pageSizeOptions = [20];
  readonly tipoDocAcuTable = new MatTableDataSource<TipoDocumentoAcuerdoModel>([]);

  private readonly dialog = inject(MatDialog);

  openDialog(row?: TipoDocumentoAcuerdoModel, action?: string): void {
    this.dialog.open(TiposDocumentoAcuerdoFormulario, {
      width: '520px',
      position: { right: '0px' },
      disableClose: true,
      data: {
        document: row,
        accion: action,
      },
    });
  }

  deleteDocument(row: TipoDocumentoAcuerdoModel): void {
    this.dialog
      .open(this.confirmarEliminarTpl(), {
        width: '400px',
        data: row,
      })

      .afterClosed()
      .pipe(
        filter(confirmado => confirmado === true),
        switchMap(() => this.tiposDocAcuService.updateTipoDocAcuerdos({ ...row, is_deleted: true }))
      )
      .subscribe({
        next: () => this.getTiposDocAcuerdo(),
        error: err => console.error('Error al eliminar', err),
      });
  }

  ngOnInit(): void {
    const normalize = (s: string) => s.replace(/\s+/g, ' ').trim().toLowerCase();
    this.tipoDocAcuTable.filterPredicate = (p, filter) => {
      const f = normalize(filter);
      return normalize(p.template ?? '').includes(f);
    };
    this.getTiposDocAcuerdo();
    this.tiposDocAcuService.refrescarTabla$.subscribe(() => this.getTiposDocAcuerdo());
  }

  ngAfterViewInit(): void {
    const paginator = this.paginator();
    if (paginator) {
      this.tipoDocAcuTable.paginator = paginator;
    }
  }

  /*
  getTiposDocAcuerdo(): void {
    this.tiposDocAcuService.getTipoDocAcuerdos().subscribe(data => {
      this.tipoDocAcuTable.data = data;
    });
  }  */

  getTiposDocAcuerdo(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (!idParam) {
      this.tipoDocAcuTable.data = [];

      return;
    }

    this.tiposDocAcuService.getTipoDocAcuerdos(Number(idParam)).subscribe(data => {
      //this.tipoDocAcuTable.data = data;
      this.tipoDocAcuTable.data = data.filter(ti => !ti.is_deleted);
      console.log('tipoDocAcuTable', this.tipoDocAcuTable.data);
    });
  }

  getRowNumber(index: number): number {
    const paginator = this.paginator();
    if (!paginator) {
      return index + 1;
    }
    return paginator.pageIndex * paginator.pageSize + index + 1;
  }

  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.tipoDocAcuTable.filter = filterValue.trim().toLowerCase();
  }
}
