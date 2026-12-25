import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { RespuestaApi } from '../../shared/models/tipos';

export interface PerfilUsuario {
  nombre_completo: string;
  email: string;
  telefono?: string;
  direccion?: string;
}

// Campos que el usuario puede modificar (el correo no se edita)
export type CambiosPerfil = Pick<PerfilUsuario, 'nombre_completo' | 'telefono' | 'direccion'>;

@Injectable({ providedIn: 'root' })
export class Perfil {
  private url = `${environment.apiUrl}/persona/perfil`;

  constructor(private http: HttpClient) {}

  // Datos guardados en el navegador al iniciar sesión
  obtenerLocal(): PerfilUsuario | null {
    try {
      return JSON.parse(localStorage.getItem('persona_data') ?? 'null');
    } catch {
      return null;
    }
  }

  // Consulta el perfil actualizado en el servidor
  obtener(): Observable<PerfilUsuario> {
    return this.http.get<RespuestaApi>(this.url, { headers: this.cabeceras() }).pipe(
      map(r => this.extraer(r)),
      tap(perfil => this.guardarLocal(perfil))
    );
  }

  // Envía los cambios y actualiza la copia local solo si el servidor los acepta
  actualizar(cambios: CambiosPerfil): Observable<PerfilUsuario> {
    return this.http.put<RespuestaApi>(this.url, cambios, { headers: this.cabeceras() }).pipe(
      map(r => ({ ...this.obtenerLocal()!, ...cambios, ...this.extraer(r) })),
      tap(perfil => this.guardarLocal(perfil))
    );
  }

  private extraer(r: RespuestaApi): PerfilUsuario {
    if (!r.success) {
      throw new Error(r.message ?? 'No se pudo procesar el perfil');
    }
    return r.data?.persona ?? r.data ?? {};
  }

  private guardarLocal(perfil: PerfilUsuario): void {
    localStorage.setItem('persona_data', JSON.stringify({ ...this.obtenerLocal(), ...perfil }));
    // La barra de navegación escucha este evento y refresca el nombre
    window.dispatchEvent(new Event('login'));
  }

  private cabeceras(): HttpHeaders {
    return new HttpHeaders({ Authorization: `Bearer ${localStorage.getItem('auth_token')}` });
  }
}
