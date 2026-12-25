import { Component, Inject, OnInit, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';

export interface AvisoImportanteData {
  mostrarSoloSiNoSaludable?: boolean;
}

@Component({
  selector: 'app-aviso-importante',
  standalone: true,
  imports: [
    CommonModule,
    MatProgressSpinnerModule,
    MatButtonModule,
    MatIconModule
  ],
  templateUrl: './aviso-importante.html',
  styleUrls: ['./aviso-importante.css']
})
export class AvisoImportanteComponent implements OnInit {
  private apiUrl = environment.apiUrl;
  estado: 'inicial' | 'verificando' | 'saludable' | 'no_saludable' = 'inicial';
  mensajeError = '';
  private esNavegador: boolean;

  constructor(
    public dialogRef: MatDialogRef<AvisoImportanteComponent>,
    @Inject(MAT_DIALOG_DATA) public data: AvisoImportanteData,
    private http: HttpClient,
    @Inject(PLATFORM_ID) platformId: Object
  ) {
    this.esNavegador = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    // Ya NO se consulta localStorage: el modal siempre se muestra
    // hasta que el usuario acepte y /salud confirme que el sistema está OK.
  }

  /**
   * Al hacer clic en ACEPTAR:
   * 1. Muestra pantalla de carga
   * 2. Llama a /salud
   * 3. Si saludable → cierra el modal
   * 4. Si no saludable → muestra error y permite reintentar
   */
  aceptar(): void {
    this.estado = 'verificando';
    this.mensajeError = '';

    this.http.get<any>(`${this.apiUrl}/salud`).subscribe({
      next: (respuesta) => {
        console.log('Respuesta /salud:', respuesta);

        const esSaludable =
          respuesta?.estado === 'saludable' &&
          respuesta?.modelo_cargado === true &&
          respuesta?.supabase_conectado === true &&
          respuesta?.storage_disponible === true;

        if (esSaludable) {
          this.estado = 'saludable';
          // Pequeña pausa para mostrar estado saludable
          setTimeout(() => {
            this.dialogRef.close({ aceptado: true, saludable: true });
          }, 800);
        } else {
          this.estado = 'no_saludable';
          this.mensajeError = this.construirMensajeError(respuesta);
        }
      },
      error: (error) => {
        console.error('Error al verificar salud:', error);
        this.estado = 'no_saludable';
        this.mensajeError =
          'No se pudo conectar con el servidor. Verifica que el backend esté en línea.';
      }
    });
  }

  private construirMensajeError(respuesta: any): string {
    const fallos: string[] = [];
    if (respuesta?.modelo_cargado !== true) fallos.push('Modelo de IA no cargado');
    if (respuesta?.supabase_conectado !== true) fallos.push('Base de datos no disponible');
    if (respuesta?.storage_disponible !== true) fallos.push('Almacenamiento no disponible');
    if (respuesta?.estado !== 'saludable') fallos.push('Estado general no saludable');

    return fallos.length > 0
      ? `El sistema no está operativo: ${fallos.join(', ')}.`
      : 'El sistema no está operativo en este momento.';
  }

  reintentar(): void {
    this.aceptar();
  }

  get mostrarCargando(): boolean {
    return this.estado === 'verificando' || this.estado === 'saludable';
  }
}