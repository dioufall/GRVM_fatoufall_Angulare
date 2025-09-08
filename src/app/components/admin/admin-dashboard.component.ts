import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AdminService } from '../../services/admin.service';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-admin-dashboard',
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.css']
})
export class AdminDashboardComponent implements OnInit {

  createForm: FormGroup;
  specialites: any[] = [];
  message: string = '';

  constructor(
    private fb: FormBuilder,
    private adminService: AdminService,
    private authService: AuthService,
    private router: Router
  ) {
    this.createForm = this.fb.group({
      name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
      role: ['', Validators.required],
      lieu: [''],
      specialite: ['']
    });
  }

  // Navigation vers la page de création utilisateur

  goToCreateUser() {
    this.router.navigateByUrl('/create-user'); // <- route corrigée
  }
  ngOnInit(): void {
    // Vérifie que l'utilisateur est connecté
    if (!this.authService.isLoggedIn()) {
      this.router.navigateByUrl('/login');
      return;
    }

    // Charge les spécialités
    this.loadSpecialites();
  }

  loadSpecialites(): void {
    this.adminService.getSpecialites().subscribe({
      next: (res: any[]) => {
        this.specialites = res;
      },
      error: (err: any) => {
        console.error('Erreur lors du chargement des spécialités', err);
        if (err.status === 401) {
          this.message = '🔒 Non autorisé. Veuillez vous reconnecter.';
          this.authService.clearToken();
          this.router.navigateByUrl('/login');
        }
      }
    });
  }

  onSubmit(): void {
    if (!this.createForm.valid) {
      this.message = '⚠️ Formulaire invalide, vérifiez vos champs';
      return;
    }

    const formValue = this.createForm.value;

    // Prépare le payload
    const userData: any = {
      name: formValue.name,
      email: formValue.email,
      password: formValue.password,
      role: formValue.role
    };

    // Ajoute les champs spécifiques si médecin
    if (formValue.role === 'doctor') {
      userData.lieu = formValue.lieu || '';
      userData.specialites = formValue.specialite ? [formValue.specialite] : [];
    }

    this.adminService.createUser(userData).subscribe({
      next: (res: any) => {
        this.message = `✅ ${formValue.role === 'doctor' ? 'Médecin' : 'Admin'} créé avec succès`;
        this.createForm.reset({ role: '', specialite: '' });
      },
      error: (err: any) => {
        console.error('Erreur création utilisateur:', err);
        this.message = '❌ Erreur lors de la création de l’utilisateur';
      }
    });
  }
  logout() {
    this.authService.logout().subscribe({
      next: () => {
        this.authService.clearToken(); // supprime le token
        this.router.navigateByUrl('/login'); // redirige vers login
      },
      error: err => {
        console.error('Erreur lors de la déconnexion', err);
        this.message = '❌ Impossible de se déconnecter';
      }
    });
  }
}
