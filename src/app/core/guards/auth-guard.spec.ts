//frontend/src/app/core/guards/auth-guard.spec.ts
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { AuthGuard } from './auth-guard';
import { Auth } from '../services/auth';
import { of } from 'rxjs';

describe('authGuard', () => {
  let guard: AuthGuard;
  let authServiceSpy: jasmine.SpyObj<Auth>;
  let routerSpy: jasmine.SpyObj<Router>;

  beforeEach(() => {
    authServiceSpy = jasmine.createSpyObj('Auth', ['estaAutenticado']);
    routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    TestBed.configureTestingModule({
      providers: [
        AuthGuard,
        { provide: Auth, useValue: authServiceSpy },
        { provide: Router, useValue: routerSpy }
      ]
    });

    guard = TestBed.inject(AuthGuard);
  });

  it('should allow access when user is authenticated', (done) => {
    authServiceSpy.estaAutenticado.and.returnValue(true);

    guard.canActivate({} as any, { url: '/home' } as any)
      .subscribe(result => {
        expect(result).toBeTrue();
        done();
      });
  });

  it('should redirect to login when user is not authenticated', (done) => {
    authServiceSpy.estaAutenticado.and.returnValue(false);

    guard.canActivate({} as any, { url: '/privado' } as any)
      .subscribe(result => {
        expect(result).toBeFalse();
        expect(routerSpy.navigate).toHaveBeenCalledWith(
          ['/login'],
          { queryParams: { redirect: '/privado' } }
        );
        done();
      });
  });
});
