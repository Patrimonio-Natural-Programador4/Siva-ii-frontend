import { AfterViewInit, Component, OnInit, inject, viewChild } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { RouterLink } from '@angular/router';
import { PageHeader } from '@shared';
import { ImplementerModel } from 'src/app/models/implementers';
import { ImplementersService } from 'src/app/services/implementers/implementers.service';

@Component({
  selector: 'app-listar-implementadoras',
  templateUrl: './listar.html',
  imports: [
    PageHeader,
    RouterLink,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatPaginatorModule,
    MatTableModule,
  ],
})
export class ListarImplementadoras implements OnInit, AfterViewInit {
  private readonly service = inject(ImplementersService);
  private readonly snackBar = inject(MatSnackBar);
  readonly paginator = viewChild(MatPaginator);
  readonly table = new MatTableDataSource<ImplementerModel>([]);
  readonly columns = [
    'name',
    'acronym',
    'identification_number',
    'implementer_type_name',
    'acciones',
  ];

  ngOnInit(): void {
    this.service.getImplementers().subscribe({
      next: items => (this.table.data = items),
      error: () => this.snackBar.open('No fue posible cargar las implementadoras', 'Cerrar'),
    });
  }

  ngAfterViewInit(): void {
    const paginator = this.paginator();
    if (paginator) this.table.paginator = paginator;
  }

  buscar(event: Event): void {
    this.table.filter = (event.target as HTMLInputElement).value.trim().toLowerCase();
    this.table.paginator?.firstPage();
  }
}
