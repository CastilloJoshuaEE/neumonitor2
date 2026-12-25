import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { Perfil } from '../perfil';
import { VerPerfil } from './ver-perfil';

describe('VerPerfil', () => {
  const datos = { nombre_completo: 'Ana Ruiz', email: 'ana@correo.com' };

  it('muestra los datos del usuario', async () => {
    await TestBed.configureTestingModule({
      imports: [VerPerfil],
      providers: [
        provideRouter([]),
        { provide: Perfil, useValue: { obtenerLocal: () => datos, obtener: () => of(datos) } }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(VerPerfil);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Ana Ruiz');
  });
});
