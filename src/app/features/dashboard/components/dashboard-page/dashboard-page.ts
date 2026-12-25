/*frontend/src/app/features/dashboard/components/dashboard-page/dashboard-page */
import { Component, OnInit } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { Api } from '../../../../core/services/api';
import { MatIconModule } from '@angular/material/icon';

// Angular Material
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';

interface EstadisticasPersonales {
  totalAnalisis: number;
  normales: number;
  neumonia: number;
  confianzaPromedio: string;
  ultimoAnalisis?: any;
}

@Component({
  selector: 'app-dashboard-page',
  templateUrl: './dashboard-page.html',
  styleUrls: ['./dashboard-page.css'],
  standalone: true,
  imports: [
    CommonModule,
    DecimalPipe,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule
  ]
})
export class DashboardPage implements OnInit {

  estadoServidor: boolean | null = null;
  cargando = true;
  error: string | null = null;

  estadisticas: EstadisticasPersonales = {
    totalAnalisis: 0,
    normales: 0,
    neumonia: 0,
    confianzaPromedio: '0',
  };

  constructor(
    private router: Router,
    private servidorApi: Api
  ) {}

  ngOnInit(): void {
    this.cargarDatosDashboard();
  }

  cargarDatosDashboard(): void {
    this.cargando = true;

    // Estado del servidor
    this.servidorApi.salud().subscribe({
      next: (respuesta) => {
        this.estadoServidor = respuesta.success;
        
        // Cargar historial
        this.servidorApi.obtenerHistorial().subscribe({
          next: (historialRespuesta) => {
            this.cargando = false;
            if (historialRespuesta.success && historialRespuesta.data) {
              const analisis = Array.isArray(historialRespuesta.data) 
                ? historialRespuesta.data 
                : historialRespuesta.data.data || [];
              
              const normales = analisis.filter((a: any) => 
                a.diagnostico?.toUpperCase() === 'NORMAL'
              ).length;
              
              const neumonia = analisis.filter((a: any) =>
                ['NEUMONIA', 'PNEUMONIA'].includes(a.diagnostico?.toUpperCase())
              ).length;
              
              const conConfianza = analisis.filter((a: any) => a.confianza);
              const confianzaPromedio = conConfianza.length > 0
                ? (conConfianza.reduce((acc: number, a: any) => acc + a.confianza, 0) / conConfianza.length).toFixed(1)
                : '0';
              
              this.estadisticas = {
                totalAnalisis: analisis.length,
                normales,
                neumonia,
                confianzaPromedio,
                ultimoAnalisis: analisis[0] || null,
              };
            }
          },
          error: (err) => {
            this.cargando = false;
            this.error = 'Error cargando datos del dashboard';
            console.error('Error cargando historial:', err);
          }
        });
      },
      error: (err) => {
        this.cargando = false;
        this.estadoServidor = false;
        console.error('Error verificando servidor:', err);
      }
    });
  }

  verificarSaludServidor(): void {
    this.cargarDatosDashboard();
  }

  navegar(ruta: string): void {
    this.router.navigate([ruta]);
  }

  formatearFecha(fecha: string): string {
    try {
      return new Date(fecha).toLocaleDateString('es-ES');
    } catch {
      return 'Fecha inválida';
    }
  }
}