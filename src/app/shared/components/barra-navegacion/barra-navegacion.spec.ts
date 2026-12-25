/*frontend/src/app/shared/components/barra-navegacion/barra-navegacion.spec.ts*/
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BarraNavegacion } from './barra-navegacion';
import { RouterTestingModule } from '@angular/router/testing';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

describe('BarraNavegacion', () => {
  let component: BarraNavegacion;
  let fixture: ComponentFixture<BarraNavegacion>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [BarraNavegacion],
      imports: [
        RouterTestingModule,
        MatToolbarModule,
        MatIconModule,
        MatButtonModule
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(BarraNavegacion);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should toggle menu', () => {
    component.alternarMenu();
    expect(component.menuAbierto).toBeTrue();
  });
});
