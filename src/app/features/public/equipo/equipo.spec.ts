/*frontend/src/app/features/public/equipo/equipo.spec.ts */

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

import { Equipo } from './equipo';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
describe('Equipo', () => {
  let component: Equipo;
  let fixture: ComponentFixture<Equipo>;

  beforeEach(async () => {
    
    await TestBed.configureTestingModule({
      declarations: [Equipo],
      imports: [
        NoopAnimationsModule,
        MatCardModule,
        MatIconModule,
        MatChipsModule,
        MatDividerModule
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Equipo);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
  it('should render team members', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelectorAll('.card-miembro').length)
      .toBe(component.miembros.length);
  });
});
