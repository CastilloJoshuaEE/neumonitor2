//frontend/src/app/core/services/api.ts
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { RespuestaApi } from '../../shared/models/tipos';
import { environment } from '../../../environments/environment';
import { RespuestaAnalisisPublico } from '../../shared/models/tipos';
@Injectable({
  providedIn: 'root'
})
export class Api {
private apiUrl = environment.apiUrl;
  private frontendUrl = environment.frontendUrl;
  private secret = environment.nextAuthSecret;
  constructor(private http: HttpClient) {}

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('auth_token');
    let headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    });

    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }

    return headers;
  }

  // Métodos existentes

predecir(imagen: File): Observable<RespuestaAnalisisPublico> {
  const formData = new FormData();
  formData.append('imagen', imagen);

  return this.http
    .post<RespuestaAnalisisPublico>(`${this.apiUrl}/predecir`, formData)
    .pipe(catchError(this.manejarError));
}

  obtenerHistorial(): Observable<RespuestaApi> {
    return this.http.get<RespuestaApi>(`${this.apiUrl}/analisis/historial`, {
      headers: this.getHeaders()
    }).pipe(catchError(this.manejarError));
  }

  obtenerPerfilSalud(): Observable<RespuestaApi> {
    return this.http.get<RespuestaApi>(`${this.apiUrl}/analisis/perfil-salud`, {
      headers: this.getHeaders()
    }).pipe(catchError(this.manejarError));
  }

  salud(): Observable<RespuestaApi> {
    return this.http.get<RespuestaApi>(`${this.apiUrl}/salud`)
      .pipe(catchError(this.manejarError));
  }

  login(email: string, password: string): Observable<RespuestaApi> {
    return this.http.post<RespuestaApi>(`${this.apiUrl}/auth/login`, { email, password })
      .pipe(catchError(this.manejarError));
  }

  registro(datos: any): Observable<RespuestaApi> {
    return this.http.post<RespuestaApi>(`${this.apiUrl}/auth/registro`, datos)
      .pipe(catchError(this.manejarError));
  }

  logout(): Observable<RespuestaApi> {
    return this.http.post<RespuestaApi>(`${this.apiUrl}/auth/logout`, {}, {
      headers: this.getHeaders()
    }).pipe(catchError(this.manejarError));
  }

subirAnalisis(imagen: File, comentarios?: string): Observable<RespuestaApi> {
  const formData = new FormData();
  formData.append('imagen', imagen);

  if (comentarios) {
    formData.append('comentarios', comentarios);
  }

  // NO PASAR HEADERS AQUÍ
  return this.http
    .post<RespuestaApi>(`${this.apiUrl}/analisis/subir`, formData)
    .pipe(catchError(this.manejarError));
}


  recuperarPassword(email: string, nuevaPassword: string, confirmarPassword: string): Observable<RespuestaApi> {
    return this.http.post<RespuestaApi>(`${this.apiUrl}/auth/recuperar-password`, {
      email,
      nueva_password: nuevaPassword,
      confirmar_password: confirmarPassword
    }).pipe(catchError(this.manejarError));
  }

  private manejarError(error: any): Observable<never> {
    console.error('Error API:', error);
    
    let mensaje = 'Error desconocido';
    if (error.error?.message) {
      mensaje = error.error.message;
    } else if (error.message) {
      mensaje = error.message;
    }

    return throwError(() => ({
      success: false,
      mensaje
    }));
  }
}