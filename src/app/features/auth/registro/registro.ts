/*frontend/src/app/features/auth/registro/registro.ts*/
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';

// Angular Material
import { MatCardModule } from '@angular/material/card';
import { MatStepperModule } from '@angular/material/stepper';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatRadioModule } from '@angular/material/radio';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner'; // AÑADIDO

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
    MatProgressSpinnerModule // AÑADIDO
  ]
})
export class Registro implements OnInit {

  registroForm!: FormGroup;
  pasoActivo = 0;
  cargando = false;
  mostrarPassword = false;
  mostrarConfirmarPassword = false; // AÑADIDO

  steps = [
    'Información básica',
    'Información demográfica',
    'Experiencias COVID'
  ];

  constructor(
    private fb: FormBuilder,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.crearFormulario();
  }
irLogin(): void {
  this.router.navigate(['/login']);
}

  crearFormulario(): void {
    this.registroForm = this.fb.group({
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
        sin_covid: [false]
      })
    });
  }

  siguientePaso(): void {
    if (this.validarPasoActual()) {
      this.pasoActivo++;
    }
  }

  pasoAnterior(): void {
    if (this.pasoActivo > 0) {
      this.pasoActivo--;
    }
  }

  validarPasoActual(): boolean {
    let campos: string[] = [];

    if (this.pasoActivo === 0) {
      campos = ['nombre_completo', 'email', 'password', 'confirmar_password'];
    }

    if (this.pasoActivo === 1) {
      campos = ['fecha_nacimiento', 'tipo_zona', 'situacion_economica', 'acceso_salud'];
    }

    campos.forEach(campo => {
      this.registroForm.get(campo)?.markAsTouched();
    });

    return campos.every(campo => this.registroForm.get(campo)?.valid);
  }

  enviar(): void {
    if (this.registroForm.invalid) return;

    this.cargando = true;

    setTimeout(() => {
      alert('Registro exitoso');
      this.router.navigate(['/login']);
      this.cargando = false;
    }, 1500);
  }

  get f() {
    return this.registroForm.controls;
  }
}