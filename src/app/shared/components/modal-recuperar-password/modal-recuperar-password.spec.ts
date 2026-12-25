/*frontend/src/app/shared/components/dashboard-page/modal-recuperar-password/modal-recuperar-password.spec.ts*/

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ModalRecuperarPassword } from './modal-recuperar-password';
import { ReactiveFormsModule } from '@angular/forms';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

describe('ModalRecuperarPassword', () => {
  let component: ModalRecuperarPassword;
  let fixture: ComponentFixture<ModalRecuperarPassword>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ModalRecuperarPassword],
      imports: [
        ReactiveFormsModule,
        MatDialogModule,
        MatFormFieldModule,
        MatInputModule,
        MatButtonModule,
        MatIconModule,
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ModalRecuperarPassword);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should be invalid when form is empty', () => {
    expect(component.formulario.valid).toBeFalse();
  });
});
