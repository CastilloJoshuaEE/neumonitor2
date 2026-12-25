//frontend/src/app/features/dashboard/services/dashboard.ts
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Api } from '../../../core/services/api';

@Injectable({
  providedIn: 'root'
})
export class Dashboard{
  
  constructor(private api: Api) {}

  obtenerEstadisticas(): Observable<any> {
    return this.api.obtenerHistorial();
  }

  verificarServidor(): Observable<any> {
    return this.api.salud();
  }
}