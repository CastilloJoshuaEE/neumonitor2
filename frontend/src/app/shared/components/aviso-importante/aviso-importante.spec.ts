import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { AvisoImportanteComponent } from './aviso-importante';
import { environment } from '../../../../environments/environment';

describe('AvisoImportanteComponent', () => {
  let component: AvisoImportanteComponent;
  let fixture: ComponentFixture<AvisoImportanteComponent>;
  let httpMock: HttpTestingController;
  let dialogRefSpy: jasmine.SpyObj<MatDialogRef<AvisoImportanteComponent>>;

  beforeEach(async () => {
    dialogRefSpy = jasmine.createSpyObj('MatDialogRef', ['close']);

    localStorage.removeItem('aviso_importante_aceptado');
    localStorage.removeItem('aviso_importante_aceptado_fecha');

    await TestBed.configureTestingModule({
      imports: [
        AvisoImportanteComponent,
        HttpClientTestingModule,
        NoopAnimationsModule
      ],
      providers: [
        { provide: MatDialogRef, useValue: dialogRefSpy },
        { provide: MAT_DIALOG_DATA, useValue: { mostrarSoloSiNoSaludable: true } }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AvisoImportanteComponent);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.removeItem('aviso_importante_aceptado');
    localStorage.removeItem('aviso_importante_aceptado_fecha');
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show warning content initially', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.textContent).toContain('AVISO IMPORTANTE');
    expect(compiled.textContent).toContain('carácter exclusivamente académico');
  });

  it('should call /salud and close dialog when healthy', (done) => {
    component.aceptar();

    const req = httpMock.expectOne(`${environment.apiUrl}/salud`);
    expect(req.request.method).toBe('GET');

    req.flush({
      estado: 'saludable',
      modelo_cargado: true,
      supabase_conectado: true,
      storage_disponible: true
    });

    expect(component.estado).toBe('saludable');

    setTimeout(() => {
      expect(dialogRefSpy.close).toHaveBeenCalledWith({
        aceptado: true,
        saludable: true
      });
      done();
    }, 900);
  });

  it('should NOT save anything in localStorage when accepting', (done) => {
    component.aceptar();

    const req = httpMock.expectOne(`${environment.apiUrl}/salud`);
    req.flush({
      estado: 'saludable',
      modelo_cargado: true,
      supabase_conectado: true,
      storage_disponible: true
    });

    setTimeout(() => {
      expect(localStorage.getItem('aviso_importante_aceptado')).toBeNull();
      done();
    }, 900);
  });

  it('should show error when system is not healthy', () => {
    component.aceptar();

    const req = httpMock.expectOne(`${environment.apiUrl}/salud`);
    req.flush({
      estado: 'no saludable',
      modelo_cargado: false,
      supabase_conectado: true,
      storage_disponible: true
    });

    expect(component.estado).toBe('no_saludable');
    expect(component.mensajeError).toContain('Modelo de IA no cargado');
    expect(dialogRefSpy.close).not.toHaveBeenCalled();
  });

  it('should show error when connection fails', () => {
    component.aceptar();

    const req = httpMock.expectOne(`${environment.apiUrl}/salud`);
    req.flush({}, { status: 500, statusText: 'Server Error' });

    expect(component.estado).toBe('no_saludable');
    expect(component.mensajeError).toContain('No se pudo conectar');
  });

  it('should allow retry after failure', () => {
    component.aceptar();

    let req = httpMock.expectOne(`${environment.apiUrl}/salud`);
    req.flush({}, { status: 500, statusText: 'Error' });
    expect(component.estado).toBe('no_saludable');

    component.reintentar();
    expect(component.estado).toBe('verificando');

    req = httpMock.expectOne(`${environment.apiUrl}/salud`);
    req.flush({
      estado: 'saludable',
      modelo_cargado: true,
      supabase_conectado: true,
      storage_disponible: true
    });
    expect(component.estado).toBe('saludable');
  });

  it('should always show modal on init (no localStorage check)', () => {
    localStorage.setItem('aviso_importante_aceptado', 'true');

    const newFixture = TestBed.createComponent(AvisoImportanteComponent);
    newFixture.detectChanges();
    const newComponent = newFixture.componentInstance;

    expect(newComponent.estado).toBe('inicial');
    expect(dialogRefSpy.close).not.toHaveBeenCalled();
  });
});