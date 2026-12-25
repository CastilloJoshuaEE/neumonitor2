/* frontend/src/app/features/analisis/pages/analisis-personalizado-page/analisis-personalizado-page.spec.ts*/
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnalisisPersonalizadoPage } from './analisis-personalizado-page';
import { MatSnackBarModule } from '@angular/material/snack-bar';

describe('AnalisisPersonalizadoPage', () => {
  let component: AnalisisPersonalizadoPage;
  let fixture: ComponentFixture<AnalisisPersonalizadoPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AnalisisPersonalizadoPage],
      imports: [MatSnackBarModule]
    }).compileComponents();

    fixture = TestBed.createComponent(AnalisisPersonalizadoPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('debe crearse el componente', () => {
    expect(component).toBeTruthy();
  });

  it('debe reiniciar el formulario', () => {
    component.imagen = {} as File;
    component.resultado = {} as any;
    component.reiniciar();
    expect(component.imagen).toBeNull();
    expect(component.resultado).toBeNull();
  });
});
