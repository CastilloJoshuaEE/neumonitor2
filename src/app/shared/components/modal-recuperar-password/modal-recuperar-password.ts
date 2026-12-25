//frontend/src/shared/components/modal-recuperar-password/modal-recuperar-password.ts
import { Component, EventEmitter, Input, Output, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Api } from '../../../core/services/api';
import { MatSnackBar } from '@angular/material/snack-bar';

// Angular Material
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'app-modal-recuperar-password',
  templateUrl: './modal-recuperar-password.html',
  styleUrls: ['./modal-recuperar-password.css'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatCardModule
  ]
})
export class ModalRecuperarPassword {

  @Input() abierto = false;
  @Output() cerrar = new EventEmitter<void>();

  formulario: FormGroup;
  cargando = false;
  error: string | null = null;
  success: string | null = null;

  mostrarNuevaPassword = false;
  mostrarConfirmarPassword = false;

  constructor(
    private fb: FormBuilder,
    private api: Api,
    private snackBar: MatSnackBar
  ) {
    this.formulario = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      nuevaPassword: ['', [Validators.required, Validators.minLength(8)]],
      confirmarPassword: ['', [Validators.required]],
    });
  }

  get f() {
    return this.formulario.controls;
  }

  manejarCerrar(): void {
    this.limpiarFormulario();
    this.cerrar.emit();
  }

  // AÑADIR MÉTODO PARA CERRAR AL HACER CLICK EN EL FONDO
  cerrarAlClickFondo(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (target.classList.contains('modal-container')) {
      this.manejarCerrar();
    }
  }

  limpiarFormulario(): void {
    this.formulario.reset();
    this.error = null;
    this.success = null;
    this.cargando = false;
  }

  manejarEnviar(): void {
    if (this.formulario.invalid) {
      this.error = 'Todos los campos son obligatorios y válidos';
      return;
    }

    if (this.f['nuevaPassword'].value !== this.f['confirmarPassword'].value) {
      this.error = 'Las contraseñas no coinciden';
      return;
    }

    this.cargando = true;
    this.error = null;
    this.success  = null;

    this.api.recuperarPassword(
      this.f['email'].value,
      this.f['nuevaPassword'].value,
      this.f['confirmarPassword'].value
    ).subscribe({
      next: (respuesta) => {
        this.cargando = false;
        if (respuesta.success) {
          this.success = '¡Contraseña actualizada exitosamente! Ahora puedes iniciar sesión.';
          this.snackBar.open('Contraseña actualizada correctamente', 'Cerrar', {
            duration: 3000
          });
          setTimeout(() => {
            this.limpiarFormulario();
            this.cerrar.emit();
          }, 2000);
        } else {
          this.error = respuesta.message || 'Error al recuperar contraseña';
        }
      },
      error: (err) => {
        this.cargando = false;
        this.error = 'Error de conexión con el servidor';
      }
    });
  }
}