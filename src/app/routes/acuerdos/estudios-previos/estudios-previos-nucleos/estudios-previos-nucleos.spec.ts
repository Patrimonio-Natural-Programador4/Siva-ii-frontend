import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EstudiosPreviosNucleos } from './estudios-previos-nucleos';

describe('EstudiosPreviosNucleos', () => {
  let component: EstudiosPreviosNucleos;
  let fixture: ComponentFixture<EstudiosPreviosNucleos>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EstudiosPreviosNucleos],
    }).compileComponents();

    fixture = TestBed.createComponent(EstudiosPreviosNucleos);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
