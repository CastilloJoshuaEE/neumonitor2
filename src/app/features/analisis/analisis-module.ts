/*frontend/src/app/features/analisis/analisis-module.ts */
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';

// Angular Material
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatChipsModule } from '@angular/material/chips';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

import { AnalisisPublicoPage } from './pages/analisis-publico-page/analisis-publico-page';
import { AnalisisPersonalizadoPage } from './pages/analisis-personalizado-page/analisis-personalizado-page';
import { Historial } from '../historial/historial';
const routes: Routes = [
{ path: '', component: AnalisisPublicoPage },
{ path: 'personalizado', component: AnalisisPersonalizadoPage },
{ path: 'historial', component: Historial }

];

@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule.forChild(routes),
    AnalisisPublicoPage,
    AnalisisPersonalizadoPage,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatProgressBarModule,
    MatChipsModule,
    MatSnackBarModule,
    MatFormFieldModule,
    MatInputModule
  ]
})
export class AnalisisModule { }