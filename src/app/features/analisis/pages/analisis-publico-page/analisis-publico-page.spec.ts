/* frontend/src/app/features/analisis/pages/analisis-publico-page/analisis-publico-page.spec.ts*/
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AnalisisPublicoPage } from './analisis-publico-page';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { RouterTestingModule } from '@angular/router/testing';

describe('AnalisisPublicoPage', () => {
  let component: AnalisisPublicoPage;
  let fixture: ComponentFixture<AnalisisPublicoPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AnalisisPublicoPage],
      imports: [
        MatSnackBarModule,
        RouterTestingModule
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AnalisisPublicoPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('debe crearse', () => {
    expect(component).toBeTruthy();
  });

  it('debe reiniciar el formulario', () => {
    component.imagen = {} as File;
    component.resultado = {} as any;
    component.reiniciar();
    expect(component.imagen).toBeNull();
    expect(component.resultado).toBeNull();
  });

  it('debe detectar autenticación', () => {
    localStorage.setItem('auth_token', 'token');
    component.ngOnInit();
    expect(component.autenticado).toBeTrue();
    localStorage.removeItem('auth_token');
  });
});
