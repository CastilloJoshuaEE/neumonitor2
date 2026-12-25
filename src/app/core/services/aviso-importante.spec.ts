import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { MatDialog } from '@angular/material/dialog';
import { AvisoImportanteService } from './aviso-importante';

describe('AvisoImportanteService', () => {
  let service: AvisoImportanteService;
  let dialogSpy: jasmine.SpyObj<MatDialog>;

  beforeEach(() => {
    dialogSpy = jasmine.createSpyObj('MatDialog', ['open']);

    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        AvisoImportanteService,
        { provide: MatDialog, useValue: dialogSpy }
      ]
    });

    service = TestBed.inject(AvisoImportanteService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('mostrarSiEsNecesario should open dialog even if localStorage flag exists', () => {
    localStorage.setItem('aviso_importante_aceptado', 'true');
    dialogSpy.open.and.returnValue({
      afterClosed: () => ({ subscribe: () => {} })
    } as any);

    service.mostrarSiEsNecesario();

    expect(dialogSpy.open).toHaveBeenCalled();
    localStorage.removeItem('aviso_importante_aceptado');
  });

  it('limpiarFlagsAntiguos should remove old flags', () => {
    localStorage.setItem('aviso_importante_aceptado', 'true');
    localStorage.setItem('aviso_importante_aceptado_fecha', '2024-01-01');

    service.limpiarFlagsAntiguos();

    expect(localStorage.getItem('aviso_importante_aceptado')).toBeNull();
    expect(localStorage.getItem('aviso_importante_aceptado_fecha')).toBeNull();
  });
});