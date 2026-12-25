// frontend/src/app/features/analisis/pages/analisis-personalizado/analisis-personalizado.module.ts
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { AnalisisPersonalizadoPage } from './analisis-personalizado-page';

const routes: Routes = [
  { path: '', component: AnalisisPersonalizadoPage } // lazy-load
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    AnalisisPersonalizadoPage 
  ]
})
export class AnalisisPersonalizadoModule {}
