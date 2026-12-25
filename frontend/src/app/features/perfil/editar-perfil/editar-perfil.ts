import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { Perfil } from '../perfil';

@Component({
  selector: 'app-editar-perfil',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, MatCardModule,
    MatFormFieldModule, MatInputModule, MatButtonModule],
  templateUrl: './editar-perfil.html',
  styleUrls: ['./editar-perfil.css']
})
export class EditarPerfil implements OnInit {
  guardando = false;
  error = '';

  formulario;

  constructor(fb: FormBuilder, private servicio: Perfil, private router: Router) {
    this.formulario = fb.nonNullable.group({
      nombre_completo: ['', [Validators.required, Validators.minLength(3)]],
      telefono: ['', Validators.pattern(/^\+?[0-9 ]{7,15}$/)],
      direccion: ['', Validators.maxLength(150)]
    });
  }

  ngOnInit(): void {
    // Rellena el formulario con los datos actuales
    const actual = this.servicio.obtenerLocal();
    this.formulario.patchValue({
      nombre_completo: actual?.nombre_completo ?? '',
      telefono: actual?.telefono ?? '',
      direccion: actual?.direccion ?? ''
    });
  }

  guardar(): void {
    if (this.formulario.invalid || this.guardando) {
      this.formulario.markAllAsTouched();
      return;
    }
    this.guardando = true;
    this.error = '';
    this.servicio.actualizar(this.formulario.getRawValue()).subscribe({
      next: () => this.router.navigate(['/perfil']),
      error: err => {
        this.error = err.error?.message ?? 'No se pudieron guardar los cambios. Inténtalo de nuevo.';
        this.guardando = false;
      }
    });
  }
}
