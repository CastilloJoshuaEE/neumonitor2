/* frontend/src/app/features/analisis/pages/analisis-personalizado-page/analisis-personalizado-page.ts */
import { Component, OnInit } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Api } from '../../../../core/services/api';
import { MatSnackBarModule } from '@angular/material/snack-bar';

// Importaciones de Angular Material
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';

interface ResultadoAnalisisPersonalizado {
  diagnostico?: 'NORMAL' | 'NEUMONIA' | 'PNEUMONIA';
  confianza?: number;
  probabilidades?: {
    normal: number;
    neumonia: number;
  };
  vulnerabilidad?: {
    nivel: string;
    prioridad: string;
    explicacion: string;
  };
  data?: {
    detalles_analisis?: string;
  };
  error?: string;
}

@Component({
  selector: 'app-analisis-personalizado-page',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatChipsModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatSnackBarModule
  ],
  templateUrl: './analisis-personalizado-page.html',
  styleUrls: ['./analisis-personalizado-page.css']
})
export class AnalisisPersonalizadoPage implements OnInit {

  imagen: File | null = null;
  imagenPreview: string | null = null;
  resultado: ResultadoAnalisisPersonalizado | null = null;

  cargando = false;
  errorValidacion: string | null = null;

  constructor(
    private api: Api,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {}

  seleccionarImagen(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;

    const archivo = input.files[0];

    // Validar tipo de archivo
    if (!archivo.type.match(/image\/(jpeg|jpg|png)/)) {
      this.errorValidacion = 'Formato no válido. Solo se aceptan imágenes JPG o PNG';
      this.snackBar.open(this.errorValidacion, 'Cerrar', { 
        duration: 4000,
        panelClass: ['error-snackbar']
      });
      return;
    }

    // Validar tamaño (10MB máximo)
    if (archivo.size > 10 * 1024 * 1024) {
      this.errorValidacion = 'La imagen supera el tamaño máximo de 10MB';
      this.snackBar.open(this.errorValidacion, 'Cerrar', { 
        duration: 4000,
        panelClass: ['error-snackbar']
      });
      return;
    }

    this.imagen = archivo;
    this.imagenPreview = URL.createObjectURL(archivo);
    this.errorValidacion = null;
    this.resultado = null;
  }

  enviarAnalisis(): void {
    if (!this.imagen) {
      this.errorValidacion = 'Por favor selecciona una imagen primero';
      return;
    }

    this.cargando = true;
    this.resultado = null;

    this.api.subirAnalisis(this.imagen, 'Análisis personalizado').subscribe({
      next: (respuesta) => {
        this.cargando = false;
        
        if (respuesta.success && respuesta.data) {
          this.resultado = respuesta.data;
          
          this.snackBar.open('Análisis completado exitosamente', 'Cerrar', { 
            duration: 5000,
            panelClass: ['success-snackbar']
          });
        } else {
          this.resultado = { 
            error: respuesta.message || 'Error al procesar el análisis' 
          };
          
          this.snackBar.open(
            respuesta.message || 'Error al procesar el análisis', 
            'Cerrar', 
            { 
              duration: 5000,
              panelClass: ['error-snackbar']
            }
          );
        }
      },
      error: (err) => {
        this.cargando = false;
        
        const mensajeError = err.error?.message || 'Error de conexión con el servidor';
        this.resultado = { error: mensajeError };
        
        this.snackBar.open(mensajeError, 'Cerrar', { 
          duration: 5000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  reiniciar(): void {
    this.imagen = null;
    this.resultado = null;
    
    if (this.imagenPreview) {
      URL.revokeObjectURL(this.imagenPreview);
    }
    
    this.imagenPreview = null;
    this.errorValidacion = null;
  }

  formatearTamano(bytes?: number): string {
    if (!bytes) return '0 KB';
    
    const kb = bytes / 1024;
    if (kb < 1024) {
      return `${kb.toFixed(1)} KB`;
    }
    
    const mb = kb / 1024;
    return `${mb.toFixed(1)} MB`;
  }

  colorVulnerabilidad(nivel?: string): string {
    switch (nivel?.toUpperCase()) {
      case 'ALTA': return 'warn';
      case 'MEDIA': return 'accent';
      case 'BAJA': return 'primary';
      default: return '';
    }
  }
}