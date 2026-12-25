import { Component, OnInit } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { BarraNavegacion } from './shared/components/barra-navegacion/barra-navegacion';
import { AvisoImportanteService } from './core/services/aviso-importante';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, BarraNavegacion],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class App implements OnInit {
  title = 'Neumonitor';

  constructor(private avisoService: AvisoImportanteService) {}

  ngOnInit(): void {
    // Limpia flags antiguos que hayan quedado de versiones previas
    // (para que el aviso se vuelva a mostrar en navegadores que ya lo aceptaron)
    this.avisoService.limpiarFlagsAntiguos();

    // Muestra el aviso SIEMPRE al inicio.
    // Solo se cerrará cuando /salud confirme que el sistema está saludable.
    this.avisoService.mostrarSiEsNecesario();
  }
}