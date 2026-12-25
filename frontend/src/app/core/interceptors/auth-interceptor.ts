//frontend/src/app/core/interceptors/auth-interceptor.ts
import { Injectable } from '@angular/core';
import {
  HttpInterceptor,
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpErrorResponse
} from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';
@Injectable()
export class AuthInterceptor implements HttpInterceptor {

  constructor(private router: Router) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {

    const token = localStorage.getItem('auth_token');

    let authReq = req;

    if (token && !req.url.includes('/auth/login')) {

      //  SI ES FORMDATA → NO TOCAR CONTENT-TYPE
      if (req.body instanceof FormData) {
        authReq = req.clone({
          setHeaders: {
            Authorization: `Bearer ${token}`
          }
        });
      } 
      //  JSON normal
      else {
        authReq = req.clone({
          setHeaders: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });
      }
    }

    return next.handle(authReq).pipe(
      catchError((error: HttpErrorResponse) => {

        if (error.status === 401) {
          localStorage.removeItem('auth_token');
          localStorage.removeItem('persona_data');
          window.dispatchEvent(new Event('logout'));

          this.router.navigate(['/login'], {
            queryParams: { redirect: this.router.url }
          });
        }

        return throwError(() => error);
      })
    );
  }
}