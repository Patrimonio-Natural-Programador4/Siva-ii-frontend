import { CommonModule } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  DestroyRef,
  EventEmitter,
  Input,
  Output,
  inject,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MtxDrawer } from '@ng-matero/extensions/drawer';
import { takeUntil } from 'rxjs';
import { AporteEi } from 'src/app/models/aportes-ei';
import { AporteEiDrawer } from './aporte-ei-drawer';

@Component({
  selector: 'app-aportes-ei',
  imports: [CommonModule, MatButtonModule, MatIconModule],
  templateUrl: './aportes-ei.html',
})
export class AportesEi {
  @Input() aportes: AporteEi[] = [];
  @Input() disabled = false;
  @Output() readonly aportesChange = new EventEmitter<AporteEi[]>();
  private readonly drawer = inject(MtxDrawer);
  private readonly snackBar = inject(MatSnackBar);
  private readonly destroyRef = inject(DestroyRef);
  private readonly cdr = inject(ChangeDetectorRef);

  get totalAportes(): number {
    return this.aportes.reduce((total, aporte) => total + aporte.complementary_value, 0);
  }

  abrir(): void {
    if (this.disabled) return;
    const ref = this.drawer.open(AporteEiDrawer, { position: 'right', width: 'min(900px, 95vw)' });
    ref.instance.agregar
      .pipe(takeUntil(ref.afterDismissed()), takeUntilDestroyed(this.destroyRef))
      .subscribe(aporte => {
        if (this.aportes.some(item => item.implementer_id === aporte.implementer_id)) {
          this.snackBar.open('La entidad ya tiene un aporte EI agregado', 'Cerrar', {
            duration: 4000,
          });
          return;
        }
        this.aportes = [...this.aportes, aporte];
        this.aportesChange.emit(this.aportes);
        this.cdr.markForCheck();
        ref.dismiss();
      });
    ref.instance.cerrar
      .pipe(takeUntil(ref.afterDismissed()), takeUntilDestroyed(this.destroyRef))
      .subscribe(() => ref.dismiss());
  }

  quitar(aporte: AporteEi): void {
    if (this.disabled) return;
    this.aportes = this.aportes.filter(item => item !== aporte);
    this.aportesChange.emit(this.aportes);
  }
}
