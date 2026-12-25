import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { Perfil, PerfilUsuario } from '../perfil';

@Component({
  selector: 'app-ver-perfil',
  standalone: true,
  imports: [CommonModule, RouterLink, MatCardModule, MatButtonModule, MatIconModule],
  templateUrl: './ver-perfil.html',
  styleUrls: ['./ver-perfil.css']
})
export class VerPerfil implements OnInit {
  perfil: PerfilUsuario | null = null;
  aviso = '';

  constructor(private servicio: Perfil) {}

  ngOnInit(): void {
    // Primero se muestran los datos locales y luego se actualizan
    this.perfil = this.servicio.obtenerLocal();
    this.servicio.obtener().subscribe({
      next: perfil => (this.perfil = { ...this.perfil, ...perfil }),
      error: () => (this.aviso = 'No se pudo actualizar. Se muestran los datos guardados en este equipo.')
    });
  }
}
