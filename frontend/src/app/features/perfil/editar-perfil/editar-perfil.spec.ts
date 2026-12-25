import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { of } from 'rxjs';
import { Perfil } from '../perfil';
import { EditarPerfil } from './editar-perfil';

describe('EditarPerfil', () => {
  let servicio: jasmine.SpyObj<Perfil>;

  beforeEach(async () => {
    servicio = jasmine.createSpyObj<Perfil>('Perfil', ['obtenerLocal', 'actualizar']);
    servicio.obtenerLocal.and.returnValue({ nombre_completo: 'Ana Ruiz', email: 'ana@correo.com' });
    servicio.actualizar.and.returnValue(of({ nombre_completo: 'Ana Ruiz', email: 'ana@correo.com' }));

    await TestBed.configureTestingModule({
      imports: [EditarPerfil],
      providers: [provideRouter([]), provideNoopAnimations(), { provide: Perfil, useValue: servicio }]
    }).compileComponents();
  });

  it('no envía un formulario inválido', () => {
    const componente = TestBed.createComponent(EditarPerfil).componentInstance;
    componente.formulario.patchValue({ nombre_completo: '' });
    componente.guardar();
    expect(servicio.actualizar).not.toHaveBeenCalled();
  });
});
