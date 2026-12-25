import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Perfil } from './perfil';

describe('Perfil', () => {
  let servicio: Perfil;
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    servicio = TestBed.inject(Perfil);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
    localStorage.clear();
  });

  it('guarda los cambios cuando el servidor los acepta', () => {
    servicio.actualizar({ nombre_completo: 'Ana Ruiz' }).subscribe();
    const peticion = http.expectOne(r => r.url.endsWith('/persona/perfil'));
    expect(peticion.request.method).toBe('PUT');
    peticion.flush({ success: true });
    expect(servicio.obtenerLocal()?.nombre_completo).toBe('Ana Ruiz');
  });

  it('no guarda nada cuando el servidor rechaza los cambios', () => {
    servicio.actualizar({ nombre_completo: 'Ana Ruiz' }).subscribe({ error: () => {} });
    http.expectOne(r => r.url.endsWith('/persona/perfil')).flush({ success: false });
    expect(servicio.obtenerLocal()).toBeNull();
  });
});
