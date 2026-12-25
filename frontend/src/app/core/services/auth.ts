//frontend/src/app/core/services/auth.ts

import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { map, catchError, tap } from 'rxjs/operators';
import { Router } from '@angular/router';
import { RespuestaApi, Usuario } from '../../shared/models/tipos';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class Auth {
private apiUrl = environment.apiUrl;
  private frontendUrl = environment.frontendUrl;
  private secret = environment.nextAuthSecret;
  private usuarioSubject= new BehaviorSubject<Usuario| null>(null);
  private cargandoSubject= new BehaviorSubject<boolean>(true);
  usuario$=this.usuarioSubject.asObservable();
  cargando$= this.cargandoSubject.asObservable();
  constructor(private http: HttpClient, private router: Router){
    this.verificarAutenticacionInicial();

  }
  private verificarAutenticacionInicial():void{
    const token= localStorage.getItem('auth_token');
    const personData=localStorage.getItem('persona_data');
    if(token && personData){
      try{
        const usuario= JSON.parse(personData);
        this.usuarioSubject.next(usuario);

      }catch(error){
        console.error('Error parseando datos de usuario:', error);
        this.limpiarSesion();
      } 
    }
    this.cargandoSubject.next(false);
  }
  login(email: string, password: string): Observable<RespuestaApi> {
  return this.http.post<RespuestaApi>(`${this.apiUrl}/auth/login`, { email, password })
    .pipe(
      tap(respuesta => {
        console.log(' Respuesta login:', respuesta);
        if (respuesta.success && respuesta.data?.token) {
          const token = respuesta.data.token;
          const persona = respuesta.data.persona;
          
          localStorage.setItem('auth_token', token);
          localStorage.setItem('persona_data', JSON.stringify(persona));
          
          // Forzar recarga del interceptor
          this.usuarioSubject.next(persona);
          window.dispatchEvent(new CustomEvent('login', { detail: { token } }));
          
          console.log(' Token guardado:', token);
        }
      }),
catchError(error => {
  const mensaje = error.error?.detail 
    || error.error?.message 
    || error.message 
    || 'Error en el inicio de sesión';
  return of({
    success: false,
    message: mensaje
  });
})
    );
}
  logout(): Observable<RespuestaApi>{
    return this.http.post<RespuestaApi>(`${this.apiUrl}/auth/logout`, {})
    .pipe(
      tap(()=>{
        this.limpiarSesion();
      }),
      catchError(()=>{
        this.limpiarSesion();
        return of({success:true});
      })
    );
  }
  private limpiarSesion(): void{
    localStorage.removeItem('auth_token');
    localStorage.removeItem('persona_data');
    document.cookie= 'auth_token=; path=/; max-age=0';
    this.usuarioSubject.next(null);
    window.dispatchEvent(new Event('logout'));
    this.router.navigate(['/login']);
  }
  obtenerToken(): string | null{
    return localStorage.getItem('auth_token');
  }
  estaAutenticado(): boolean{
    return !!this.obtenerToken();
  }
  obtenerUsuario(): Usuario | null {
    return this.usuarioSubject.value;
  }

}
