import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, NavigationEnd, RouterLink } from '@angular/router';
import { filter } from 'rxjs/operators';
import { Api } from '../../../core/services/api';
import { ThemeService } from '../../../core/services/theme';
// Angular Material
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

interface Enlace {
  texto: string;
  icono: string;
  ruta: string;
}

@Component({
  selector: 'app-barra-navegacion',
  templateUrl: './barra-navegacion.html',
  styleUrls: ['./barra-navegacion.css'],
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    MatToolbarModule,
    MatIconModule,
    MatButtonModule,
    MatMenuModule,
    MatSidenavModule,
    MatListModule,
    MatProgressSpinnerModule
  ]
})
export class BarraNavegacion implements OnInit, OnDestroy {

  menuAbierto = false;
  cargando = false;
  usuarioAutenticado = false;
  personaData: any = null;

  rutaActual = '';

  enlacesBase: Enlace[] = [
    { texto: 'Equipo', icono: 'group', ruta: '/equipo' },
  ];

  enlaceAnalisis: Enlace = { texto: 'Análisis', icono: 'assessment', ruta: '/analisis' };
  enlaceHistorial: Enlace = { texto: 'Historial', icono: 'history', ruta: '/historial' };
  enlaceDashboard: Enlace = { texto: 'Dashboard', icono: 'dashboard', ruta: '/dashboard' };

  constructor(
    private router: Router,
    public themeService: ThemeService,
    private servidorApi: Api
  ) {}

  ngOnInit(): void {
    this.verificarAutenticacion();

    window.addEventListener('storage', () => this.verificarAutenticacion());
    window.addEventListener('login', () => this.verificarAutenticacion());
    window.addEventListener('logout', () => {
      this.usuarioAutenticado = false;
      this.personaData = null;
    });

    this.router.events
      .pipe(filter(e => e instanceof NavigationEnd))
      .subscribe((event: any) => {
        this.rutaActual = event.urlAfterRedirects;
        this.cargando = false;
      });
  }

  ngOnDestroy(): void {
    window.removeEventListener('storage', () => {});
    window.removeEventListener('login', () => {});
    window.removeEventListener('logout', () => {});
  }

  verificarAutenticacion() {
    const token = localStorage.getItem('auth_token');
    const persona = localStorage.getItem('persona_data');

    if (token && persona) {
      this.usuarioAutenticado = true;
      try {
        this.personaData = JSON.parse(persona);
      } catch {
        this.personaData = null;
      }
    } else {
      this.usuarioAutenticado = false;
      this.personaData = null;
    }
  }
obtenerIniciales(nombreCompleto?: string): string {
  if (!nombreCompleto) return '?';

  const palabras = nombreCompleto
    .trim()
    .split(' ')
    .filter(p => p.length > 0);

  if (palabras.length === 1) {
    return palabras[0].charAt(0).toUpperCase();
  }

  return (
    palabras[0].charAt(0) +
    palabras[1].charAt(0)
  ).toUpperCase();
}

  get enlacesVisibles(): Enlace[] {
    return this.usuarioAutenticado
      ? [...this.enlacesBase, this.enlaceHistorial, this.enlaceDashboard]
      : [...this.enlacesBase, this.enlaceAnalisis];
  }

  alternarMenu() {
    this.menuAbierto = !this.menuAbierto;
  }

  navegar(ruta: string) {
    if (ruta === '/analisis' && this.usuarioAutenticado) {
      this.router.navigate(['/dashboard']);
      this.menuAbierto = false;
      return;
    }

    if (ruta === '/historial' && !this.usuarioAutenticado) {
      this.router.navigate(['/login']);
      this.menuAbierto = false;
      return;
    }

    if (this.rutaActual === ruta) {
      this.menuAbierto = false;
      return;
    }

    this.cargando = true;
    this.menuAbierto = false;
    this.router.navigate([ruta]);
  }

  alternarTema() {
    this.themeService.toggleTheme();
  }

  manejarLogout() {
    if (this.cargando) return;

    this.cargando = true;

    localStorage.removeItem('auth_token');
    localStorage.removeItem('persona_data');
    document.cookie = 'auth_token=; path=/; max-age=0';

    this.usuarioAutenticado = false;
    this.personaData = null;

    window.dispatchEvent(new Event('logout'));

    this.servidorApi.logout().subscribe({
      error: () => {}
    });

    setTimeout(() => {
      window.location.href = '/login';
    }, 100);
  }
}