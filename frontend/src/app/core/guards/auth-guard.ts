//frontend/src/app/core/guards/auth-guard.ts
import { Injectable } from '@angular/core';
import { CanActivateFn, CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot, Router } from '@angular/router';
import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { Auth } from '../services/auth';

@Injectable({
  providedIn: 'root'
})
export class AuthGuard implements CanActivate {
constructor(
  private authService: Auth,
  private router: Router
){}
canActivate(
  route: ActivatedRouteSnapshot,
  state: RouterStateSnapshot
): Observable<boolean>{
  if(this.authService.estaAutenticado()){
    return of(true);
  }else{
    this.router.navigate(['/login'],{
      queryParams: {redirect: state.url}
    });
    return of(false);
  }
}

}
