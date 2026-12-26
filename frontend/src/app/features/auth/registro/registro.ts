/* frontend/src/app/features/auth/registro/registro.ts */
import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
  AbstractControl,
  ValidationErrors,
} from '@angular/forms';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';

// Angular Material
import { MatCardModule } from '@angular/material/card';
import { MatStepperModule, MatStepper } from '@angular/material/stepper';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatRadioModule } from '@angular/material/radio';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-registro',
  templateUrl: './registro.html',
  styleUrls: ['./registro.css'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatStepperModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatRadioModule,
    MatCheckboxModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
  ],
})
export class Registro implements OnInit {
  @ViewChild('stepper') stepper!: MatStepper;

  registroForm!: FormGroup;
  cargando = false;
  mostrarPassword = false;
  mostrarConfirmarPassword = false;

  private apiUrl = environment.apiUrl;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private snackBar: MatSnackBar,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    this.crearFormulario();
  }

  irLogin(): void {
    this.router.navigate(['/login']);
  }

  crearFormulario(): void {
    this.registroForm = this.fb.group(
      {
        nombre_completo: ['', [Validators.required, Validators.minLength(3)]],
        email: ['', [Validators.required, Validators.email]],
        password: ['', [Validators.required, Validators.minLength(6)]],
        confirmar_password: ['', Validators.required],
        telefono: [''],
        direccion: [''],

        fecha_nacimiento: ['', Validators.required],
        tipo_zona: ['', Validators.required],
        situacion_economica: ['', Validators.required],
        acceso_salud: ['', Validators.required],

        experiencias_covid: this.fb.group({
          diagnosticado: [false],
          hospitalizado: [false],
          secuelas_respiratorias: [false],
          perdida_empleo: [false],
          sin_covid: [false],
        }),
      },
      { validators: this.passwordsMatchValidator }
    );
  }

  passwordsMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get('password')?.value;
    const confirmar = control.get('confirmar_password')?.value;
    if (password && confirmar && password !== confirmar) {
      return { passwordMismatch: true };
    }
    return null;
  }

  get pasoActual(): number {
    return this.stepper ? this.stepper.selectedIndex : 0;
  }

  siguientePaso(): void {
    const paso = this.pasoActual;

    if (!this.validarPaso(paso)) {
      this.marcarPasoTouched(paso);
      this.mostrarSnackbar(this.mensajeErrorPaso(paso));
      return;
    }

    if (this.stepper) {
      this.stepper.next();
    }
  }

  pasoAnterior(): void {
    if (this.stepper && this.stepper.selectedIndex > 0) {
      this.stepper.previous();
    }
  }

  validarPaso(paso: number): boolean {
    if (paso === 0) {
      const campos = ['nombre_completo', 'email', 'password', 'confirmar_password'];
      return campos.every((c) => this.registroForm.get(c)?.valid);
    }

    if (paso === 1) {
      const campos = ['fecha_nacimiento', 'tipo_zona', 'situacion_economica', 'acceso_salud'];
      return campos.every((c) => this.registroForm.get(c)?.valid);
    }

    if (paso === 2) {
      const covid = this.registroForm.get('experiencias_covid')?.value;
      return Object.values(covid || {}).some((v) => v === true);
    }

    return true;
  }

  private marcarPasoTouched(paso: number): void {
    if (paso === 0) {
      ['nombre_completo', 'email', 'password', 'confirmar_password'].forEach((c) => {
        this.registroForm.get(c)?.markAsTouched();
      });
    } else if (paso === 1) {
      ['fecha_nacimiento', 'tipo_zona', 'situacion_economica', 'acceso_salud'].forEach((c) => {
        this.registroForm.get(c)?.markAsTouched();
      });
    } else if (paso === 2) {
      this.registroForm.get('experiencias_covid')?.markAsTouched();
    }
  }

  private mensajeErrorPaso(paso: number): string {
    if (paso === 0) return 'Completa la información básica (nombre, email y contraseña)';
    if (paso === 1) return 'Completa la información demográfica';
    if (paso === 2) return 'Selecciona al menos una opción de COVID-19';
    return 'Completa los campos requeridos';
  }

  /**
   * Envía el formulario al backend: POST /auth/registro
   */
  enviar(): void {
    this.registroForm.markAllAsTouched();

    // Validar paso 1
    if (!this.validarPaso(0)) {
      this.irAlPaso(0);
      this.mostrarSnackbar(this.mensajeErrorPaso(0));
      return;
    }

    // Validar paso 2
    if (!this.validarPaso(1)) {
      this.irAlPaso(1);
      this.mostrarSnackbar(this.mensajeErrorPaso(1));
      return;
    }

    // Validar paso 3
    if (!this.validarPaso(2)) {
      this.irAlPaso(2);
      this.mostrarSnackbar(this.mensajeErrorPaso(2));
      return;
    }

    // Verificar que el formulario completo sea válido (incluye passwordMismatch)
    if (this.registroForm.invalid) {
      this.mostrarSnackbar('Hay errores en el formulario. Revisa los campos marcados.');
      return;
    }

    // Construir el payload para el backend
    const v = this.registroForm.value;
    const payload = {
      email: v.email,
      password: v.password,
      nombre_completo: v.nombre_completo,
      telefono: v.telefono || '',
      direccion: v.direccion || '',
      fecha_nacimiento: v.fecha_nacimiento,
      tipo_zona: v.tipo_zona,
      situacion_economica: v.situacion_economica,
      acceso_salud: v.acceso_salud,
      experiencias_covid: v.experiencias_covid,
    };

    this.cargando = true;

    this.http.post<any>(`${this.apiUrl}/auth/registro`, payload).subscribe({
      next: (resp) => {
        this.cargando = false;
        if (resp?.success) {
          this.snackBar.open(
            resp.message || 'Registro exitoso. Ahora puedes iniciar sesión.',
            'Cerrar',
            {
              duration: 4000,
              panelClass: ['success-snackbar'],
            }
          );
          this.router.navigate(['/login']);
        } else {
          this.mostrarSnackbar(resp?.message || 'Error al registrar. Intenta de nuevo.');
        }
      },
      error: (err) => {
        this.cargando = false;
        console.error('Error en registro:', err);

        // Extraer el mensaje del backend (FastAPI devuelve detail)
        const mensaje =
          err.error?.detail ||
          err.error?.message ||
          err.message ||
          'Error al registrar. Intenta de nuevo.';

        this.mostrarSnackbar(mensaje);
      },
    });
  }

  irAlPaso(paso: number): void {
    if (this.stepper) {
      this.stepper.selectedIndex = paso;
    }
  }

  private mostrarSnackbar(mensaje: string): void {
    this.snackBar.open(mensaje, 'Cerrar', {
      duration: 4000,
      panelClass: ['error-snackbar'],
    });
  }

  get f() {
    return this.registroForm.controls;
  }

  get experienciasCovid(): FormGroup {
    return this.registroForm.get('experiencias_covid') as FormGroup;
  }
}