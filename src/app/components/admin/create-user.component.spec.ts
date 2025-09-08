import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { of, throwError } from 'rxjs';
import { Router } from '@angular/router';
import { AdminService } from '../../services/admin.service';

import { CreateUserComponent } from './create-user.component';

class MockAdminService {
  createUser(data: any) {
    if (data.email === 'doctor@test.com') {
      return of({ message: 'Utilisateur doctor créé' });
    } else {
      return throwError(() => new Error('Erreur création'));
    }
  }
}

class MockRouter {
  navigateByUrl(url: string) {}
}

describe('CreateUserComponent', () => {
  let component: CreateUserComponent;
  let fixture: ComponentFixture<CreateUserComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CreateUserComponent],
      imports: [ReactiveFormsModule],
      providers: [
        { provide: AdminService, useClass: MockAdminService },
        { provide: Router, useClass: MockRouter }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(CreateUserComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should create doctor successfully', () => {
    component.createForm.setValue({
      name: 'Test Doctor',
      email: 'doctor@test.com',
      password: '123456',
      role: 'doctor'
    });

    spyOn(window, 'alert');
    component.onSubmit();
    expect(window.alert).toHaveBeenCalledWith('Utilisateur doctor créé');
  });

  it('should show error on creation failure', () => {
    component.createForm.setValue({
      name: 'Fail User',
      email: 'fail@test.com',
      password: '123456',
      role: 'doctor'
    });

    spyOn(window, 'alert');
    component.onSubmit();
    expect(window.alert).toHaveBeenCalledWith('Erreur lors de la création de l\'utilisateur');
  });
});