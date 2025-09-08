import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AdminService } from '../../services/admin.service';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-create-user',
  templateUrl: './create-user.component.html',
  styleUrls: ['./create-user.component.css']
})
export class CreateUserComponent implements OnInit {

  createForm: FormGroup;
  specialites: any[] = [];
  message: string = '';
  isDoctor: boolean = false;

  constructor(
    private fb: FormBuilder,
    private adminService: AdminService,
    private authService: AuthService,
    private router: Router
  ) {
    this.createForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      role: ['', Validators.required],
      lieu: [''],
      specialite: ['']
    });
  }

  ngOnInit(): void {
    if (!this.authService.isLoggedIn()) {
      this.router.navigateByUrl('/login');
      return;
    }

    this.loadSpecialites();

    this.createForm.get('role')?.valueChanges.subscribe(role => {
      this.isDoctor = role === 'doctor';
      if (!this.isDoctor) {
        this.createForm.patchValue({ lieu: '', specialite: '' });
      }
    });
  }

  loadSpecialites(): void {
    this.adminService.getSpecialites().subscribe({
      next: res => this.specialites = res,
      error: err => console.error('Erreur chargement spécialités', err)
    });
  }

  onSubmit(): void {
    if (!this.createForm.valid) {
      this.message = '⚠️ Formulaire invalide, vérifiez vos champs';
      return;
    }

    const formValue = this.createForm.value;

    // Prépare le payload pour Laravel
    const payload: any = {
      name: formValue.name,
      email: formValue.email,
      password: formValue.password,
      password_confirmation: formValue.password, // obligatoire pour Laravel
      role: formValue.role
    };

    if (formValue.role === 'doctor') {
      payload.lieu = formValue.lieu || '';
      payload.specialites = formValue.specialite ? [formValue.specialite] : [];
    }

    this.adminService.createUser(payload).subscribe({
      next: res => {
        this.message = `✅ ${formValue.role === 'doctor' ? 'Médecin' : 'Admin'} créé avec succès`;
        this.createForm.reset({ role: '', specialite: '' });
      },
      error: err => {
        console.error('Erreur création utilisateur', err);
        if (err.status === 422 && err.error.errors) {
          const messages = Object.values(err.error.errors).flat().join(' ');
          this.message = `❌ Erreurs : ${messages}`;
        } else {
          this.message = '❌ Erreur lors de la création de l’utilisateur';
        }
      }
    });
  }
}
