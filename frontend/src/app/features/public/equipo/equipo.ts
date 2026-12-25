import { Component } from '@angular/core';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { MatButtonModule } from '@angular/material/button';

interface MiembroEquipo {
  nombre: string;
  rol: string;
  descripcion: string[];
  color: string;
  foto?: string;
}

@Component({
  selector: 'app-equipo',
  templateUrl: './equipo.html',
  styleUrls: ['./equipo.css'],
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatChipsModule,
    MatDividerModule,
    MatButtonModule
  ]
})
export class Equipo {
  esPantallaPequena = false;
  
  constructor(private breakpointObserver: BreakpointObserver) {
    this.breakpointObserver.observe([Breakpoints.Handset])
      .subscribe(result => {
        this.esPantallaPequena = result.matches;
      });
  }

  proyecto = {
    nombre: 'Neumonitor',
    descripcion: 'Sistema web de detección automática de neumonía mediante inteligencia artificial',
    objetivos: [
      'Proporcionar diagnósticos preliminares rápidos y accesibles',
      'Asistir a profesionales médicos en la detección temprana',
      'Reducir tiempos de diagnóstico mediante IA',
      'Ofrecer una interfaz intuitiva para análisis de radiografías'
    ],
    tecnologias: [
      'Angular', 'TypeScript', 'Angular Material',
      'FastAPI', 'Python', 'TensorFlow', 'MobileNetV2'
    ]
  };

  miembros: MiembroEquipo[] = [
    {
      nombre: 'John Villacís Ramón',
      rol: 'Dataset & Preprocesamiento',
      descripcion: [
        'Recopilación y limpieza del dataset',
        'Aumento de imágenes',
        'Preparación de datos médicos'
      ],
      color: '#1976d2',
      foto: 'assets/fotos-equipo/john-villacis.jpg'
    },
    {
      nombre: 'Joshua Vallejo Luna',
      rol: 'Machine Learning Engineer',
      descripcion: [
        'Entrenamiento de modelo CNN',
        'Optimización de métricas',
        'Implementación de IA'
      ],
      color: '#9c27b0',
      foto: 'assets/fotos-equipo/joshua-vallejo.jpeg'
    },
    {
      nombre: 'Joshúa Castillo Merejildo',
      rol: 'Backend & API Developer',
      descripcion: [
        'API de predicción',
        'Gestión de imágenes',
        'Infraestructura backend'
      ],
      color: '#0288d1',
      foto: 'assets/fotos-equipo/joshua-castillo.jpg'
    },
    {
      nombre: 'Juan Larrea Martínez',
      rol: 'Frontend Developer',
      descripcion: [
        'Diseño de interfaz',
        'Dashboards',
        'Integración con API'
      ],
      color: '#2e7d32',
      foto: 'assets/fotos-equipo/juan-larrea.jpg'
    },
    {
      nombre: 'Brithany Suárez Palacios',
      rol: 'Documentación & Comunicación',
      descripcion: [
        'Documentación técnica',
        'Redacción de informes',
        'Comunicación del equipo'
      ],
      color: '#ed6c02',
      foto: 'assets/fotos-equipo/britany-suarez.jpg'
    }
  ];
}