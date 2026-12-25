import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatChipsModule } from '@angular/material/chips';
import { Api } from '../../core/services/api';
export interface Analisis {
  id: number;
  fecha: string;
  diagnostico: string;
  confianza: number;
  probabilidades?: {
    normal?: number;
    neumonia?: number;
  };
  imagen_url?: string;
}

@Component({
  selector: 'app-historial',
  templateUrl: './historial.html',
  styleUrls: ['./historial.css'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatTableModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    MatChipsModule
  ]
})
export class Historial implements OnInit {

  analisis: Analisis[] = [];
  cargando = true;
  error: string | null = null;
  displayedColumns: string[] = ['imagen', 'fecha', 'diagnostico', 'confianza'];

  constructor(
    private router: Router,
    private api: Api
  ) {}

  ngOnInit(): void {
    this.cargarHistorial();
  }

  cargarHistorial(): void {
    this.cargando = true;
    this.error = null;

    this.api.obtenerHistorial().subscribe({
      next: (respuesta) => {
        this.cargando = false;
        if (respuesta.success && respuesta.data) {
          const datos = Array.isArray(respuesta.data) ? respuesta.data : respuesta.data.data || [];
          this.analisis = datos;
        } else {
          this.error = respuesta.message || 'Error al cargar historial';
        }
      },
      error: (err) => {
        this.cargando = false;
        this.error = 'Error de conexión con el servidor';
        console.error('Error cargando historial:', err);
      }
    });
  }

  formatearFecha(fecha: string): string {
    try {
      return new Date(fecha).toLocaleDateString('es-ES', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return 'Fecha inválida';
    }
  }

  obtenerColorDiagnostico(diagnostico: string): 'primary' | 'warn' {
    return diagnostico === 'NORMAL' ? 'primary' : 'warn';
  }

  exportarCSV(): void {
    if (!this.analisis.length) return;

    const encabezados = [
      'Fecha',
      'Diagnóstico',
      'Confianza (%)',
      'Prob Normal (%)',
      'Prob Neumonía (%)',
      'Imagen URL'
    ].join(';');

    const filas = this.analisis.map(a =>
      [
        this.formatearFecha(a.fecha),
        a.diagnostico,
        a.confianza.toFixed(1),
        ((a.probabilidades?.normal || 0) * 100).toFixed(1),
        ((a.probabilidades?.neumonia || 0) * 100).toFixed(1),
        a.imagen_url || ''
      ].join(';')
    );

    const csv = '\uFEFF' + [encabezados, ...filas].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = `historial-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
  }

  irAnalisis(): void {
    this.router.navigate(['/analisis-personalizado']);
  }
}