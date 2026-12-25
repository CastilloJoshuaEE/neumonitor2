import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { AvisoImportanteComponent } from '../../shared/components/aviso-importante/aviso-importante';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AvisoImportanteService {
  private apiUrl = environment.apiUrl;
  private dialogRef: MatDialogRef<AvisoImportanteComponent> | null = null;
  private esNavegador: boolean;

  constructor(
    private dialog: MatDialog,
    private http: HttpClient,
    @Inject(PLATFORM_ID) platformId: Object
  ) {
    this.esNavegador = isPlatformBrowser(platformId);
  }

  /**
   * Muestra el modal SIEMPRE al cargar la página.
   * El modal se encarga de verificar /salud cuando el usuario pulsa Aceptar.
   * Si el sistema no está saludable, el modal permanece abierto con botón Reintentar.
   * NO se usa localStorage para "recordar" la aceptación: cada carga de página
   * vuelve a verificar el estado real del backend.
   */
  mostrarSiEsNecesario(): void {
    if (!this.esNavegador) return;

    // Evitar múltiples instancias del modal
    if (this.dialogRef) {
      return;
    }

    this.dialogRef = this.dialog.open(AvisoImportanteComponent, {
      width: '640px',
      maxWidth: '95vw',
      disableClose: true,
      autoFocus: false,
      data: { mostrarSoloSiNoSaludable: true }
    });

    this.dialogRef.afterClosed().subscribe((resultado) => {
      this.dialogRef = null;
      console.log('Modal aviso cerrado:', resultado);
    });
  }

  /**
   * Verifica el estado del sistema directamente (sin modal)
   */
  verificarSalud(): Observable<boolean> {
    return this.http.get<any>(`${this.apiUrl}/salud`).pipe(
      map((respuesta) => {
        return (
          respuesta?.estado === 'saludable' &&
          respuesta?.modelo_cargado === true &&
          respuesta?.supabase_conectado === true &&
          respuesta?.storage_disponible === true
        );
      }),
      catchError((error) => {
        console.error('Error verificando salud:', error);
        return of(false);
      })
    );
  }

  /**
   * Limpia flags antiguos de localStorage (por si quedaron de versiones previas)
   */
  limpiarFlagsAntiguos(): void {
    if (this.esNavegador) {
      localStorage.removeItem('aviso_importante_aceptado');
      localStorage.removeItem('aviso_importante_aceptado_fecha');
    }
  }

  cerrarModal(): void {
    if (this.dialogRef) {
      this.dialogRef.close({ aceptado: false });
      this.dialogRef = null;
    }
  }
}