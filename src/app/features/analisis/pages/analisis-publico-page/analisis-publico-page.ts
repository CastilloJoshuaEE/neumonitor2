/* frontend/src/app/features/analisis/pages/analisis-publico-page/analisis-publico-page.ts */
import { Component, OnInit } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Api } from '../../../../core/services/api';
import { MatSnackBarModule } from '@angular/material/snack-bar';

// Importaciones de Angular Material
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';

interface ResultadoAnalisis {
  diagnostico?: 'NORMAL' | 'PNEUMONIA';
  confianza?: number;
  clase_index?: number;
  probabilidades?: {
    normal: number;
    neumonia: number;
  };
  autenticado?: boolean;
  message?: string;
  error?: string;
}

@Component({
  selector: 'app-analisis-publico-page',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatProgressBarModule,
    MatFormFieldModule,
    MatInputModule,
    MatSnackBarModule,
    MatIconModule
  ],
  templateUrl: './analisis-publico-page.html',
  styleUrls: ['./analisis-publico-page.css']
})
export class AnalisisPublicoPage implements OnInit {

  imagen: File | null = null;
  imagenPreview: string | null = null;
  resultado: ResultadoAnalisis | null = null;

  cargando = false;
  errorValidacion: string | null = null;
  autenticado = false;

  constructor(
    private api: Api,
    private snackBar: MatSnackBar,
    private router: Router
  ) {}

  ngOnInit(): void {
    const token = localStorage.getItem('auth_token');
    this.autenticado = !!token;
  }

  seleccionarImagen(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files?.length) return;

    const archivo = input.files[0];

    if (!archivo.type.match(/image\/(jpeg|jpg|png)/)) {
      this.errorValidacion = 'Formato no soportado. Por favor, sube una imagen en formato JPG o PNG.';
      return;
    }

    if (archivo.size > 10 * 1024 * 1024) {
      this.errorValidacion = 'La imagen supera los 10MB. Por favor, sube una imagen más pequeña.';
      return;
    }

    this.imagen = archivo;
    this.imagenPreview = URL.createObjectURL(archivo);
    this.resultado = null;
    this.errorValidacion = null;
  }

  enviarAnalisis(): void {
    if (!this.imagen) {
      this.errorValidacion = 'Debes seleccionar una imagen primero';
      return;
    }

    this.cargando = true;
    this.resultado = null;

   this.api.predecir(this.imagen).subscribe({
  next: (respuesta) => {
    this.cargando = false;
    this.resultado = respuesta;

    this.snackBar.open(
      respuesta.autenticado
        ? 'Análisis guardado en tu historial'
        : 'Análisis completado exitosamente',
      'Cerrar',
      {
        duration: 4000,
        panelClass: ['success-snackbar']
      }
    );
  },
  error: (err) => {
    this.cargando = false;

    const mensajeError =
      err?.mensaje ||
      err?.detail ||
      err?.message ||
      'Error de conexión con el servidor';

    this.resultado = { error: mensajeError };

    this.snackBar.open(mensajeError, 'Cerrar', {
      duration: 4000,
      panelClass: ['error-snackbar']
    });
  }
});

  }

  reiniciar(): void {
    this.imagen = null;
    if (this.imagenPreview) {
      URL.revokeObjectURL(this.imagenPreview);
    }
    this.imagenPreview = null;
    this.resultado = null;
    this.errorValidacion = null;
  }

  irLogin(): void {
    this.router.navigate(['/login']);
  }
}