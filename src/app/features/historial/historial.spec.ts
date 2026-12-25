/*frontend/src/app/features/historial.spec.ts*/
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Historial } from './historial';
import { RouterTestingModule } from '@angular/router/testing';

describe('Historial', () => {
  let component: Historial;
  let fixture: ComponentFixture<Historial>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [Historial],
      imports: [RouterTestingModule]
    }).compileComponents();

    fixture = TestBed.createComponent(Historial);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load historial on init', () => {
    expect(component.cargando).toBeTrue();
  });
});
