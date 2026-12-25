/*frontend/src/app/features/analisis/services/analisis.ts*/

import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Api } from '../../../core/services/api';

@Injectable({
  providedIn: 'root'
})
export class AnalisisService {
  
  constructor(private api: Api) {}

  analizarPublico(imagen: File): Observable<any> {
    return this.api.predecir(imagen);
  }

  analizarPersonalizado(imagen: File, comentarios?: string): Observable<any> {
    return this.api.subirAnalisis(imagen, comentarios);
  }
}