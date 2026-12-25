// frontend/src/app/app.routes.ts
import { Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth-guard';
import { Registro } from './features/auth/registro/registro';
import { Login } from './features/auth/login/login';
import { DashboardPage } from './features/dashboard/components/dashboard-page/dashboard-page';
import { AnalisisPersonalizadoPage } from './features/analisis/pages/analisis-personalizado-page/analisis-personalizado-page';
import { Equipo } from './features/public/equipo/equipo';
export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  { path: 'registro', component: Registro },
  { path: 'login', component: Login },
{
  path: 'analisis',
  loadChildren: () =>
    import('./features/analisis/analisis-module')
      .then(m => m.AnalisisModule)
},
{ path: 'equipo', component: Equipo },
  { 
    path: 'dashboard',
    component: DashboardPage,
    canActivate: [AuthGuard]
  },

  {
    path: 'historial',
    loadChildren: () => import('./features/historial/historial.module').then(m => m.HistorialModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'personalizado',
    loadChildren: () => import('./features/analisis/pages/analisis-personalizado-page/analisis-personalizado.module').then(m => m.AnalisisPersonalizadoModule),
    canActivate: [AuthGuard]
  },

// Perfil del usuario (requiere sesión iniciada)
  {
    path: 'perfil',
    canActivate: [AuthGuard],
    loadComponent: () => import('./features/perfil/ver-perfil/ver-perfil').then(m => m.VerPerfil)
  },
  {
    path: 'perfil/editar',
    canActivate: [AuthGuard],
    loadComponent: () => import('./features/perfil/editar-perfil/editar-perfil').then(m => m.EditarPerfil)
  },

  { path: '**', redirectTo: 'login' }
];
