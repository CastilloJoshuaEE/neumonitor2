// frontend/src/app/features/historial/historial.module.ts
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { Historial } from './historial';

const routes: Routes = [
  { path: '', component: Historial }
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(routes),
    Historial 
  ]
})
export class HistorialModule {}
