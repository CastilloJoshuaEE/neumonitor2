/*frontend/src/app/features/auth/login/login.ts*/
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Auth } from '../../../core/services/auth';
import { MatSnackBar } from '@angular/material/snack-bar';

// Angular Material
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';

// Modal de recuperación
import { ModalRecuperarPassword } from '../../../shared/components/modal-recuperar-password/modal-recuperar-password';

@Component({
  selector: 'app-login',
  templateUrl: './login.html',
  styleUrls: ['./login.css'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    MatCardModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatDividerModule,
    ModalRecuperarPassword // AÑADIDO
  ]
})
export class Login implements OnInit {
  loginForm: FormGroup;
  cargando = false;
  mostrarPassword = false;
  error: string | null = null;
  
  modalRecuperarAbierto = false; // AÑADIDO para controlar el modal

  constructor(
    private fb: FormBuilder,
    private authService: Auth,
    private router: Router,
    private snackBar: MatSnackBar
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  ngOnInit(): void {
    // Si ya está autenticado, redirigir a dashboard
    if (this.authService.estaAutenticado()) {
      this.router.navigate(['/dashboard']);
    }
  }

  toggleMostrarPassword(): void {
    this.mostrarPassword = !this.mostrarPassword;
  }
  
  // AÑADIDO: Método para abrir modal de recuperación
  abrirModalRecuperar(): void {
    this.modalRecuperarAbierto = true;
  }
  
  // AÑADIDO: Método para cerrar modal de recuperación
  cerrarModalRecuperar(): void {
    this.modalRecuperarAbierto = false;
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      return;
    }

    this.cargando = true;
    this.error = null;
    const { email, password } = this.loginForm.value;

    this.authService.login(email, password).subscribe({
      next: (respuesta) => {
        this.cargando = false;
        if (respuesta.success) {
          this.snackBar.open('Inicio de sesión exitoso', 'Cerrar', {
            duration: 3000
          });
          this.router.navigate(['/dashboard']);
        } else {
          this.error = respuesta.message || 'Error en el inicio de sesión';
        }
      },
      error: (err) => {
        this.cargando = false;
        this.error = 'Error de conexión con el servidor';
        console.error('Error en login:', err);
      }
    });
  }
}