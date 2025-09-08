import { Component } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
})
export class LoginComponent {

  loginForm: FormGroup = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required])
  });

  constructor(private authService: AuthService, private router: Router) {}

  onSubmit() {
    if (this.loginForm.invalid) {
      alert('Veuillez remplir tous les champs correctement.');
      return;
    }

    this.authService.login(this.loginForm.value).subscribe({
      next: (res: any) => {
        if (!res.access_token) {
          alert('Le serveur n’a pas renvoyé de token.');
          return;
        }

        // Stocke le token sous le même nom que l'interceptor
        localStorage.setItem('access_token', res.access_token);
        localStorage.setItem('user', JSON.stringify(res.user));

        const roles: string[] = res.user?.roles || [];

        if (roles.includes('admin')) {
          this.router.navigateByUrl('/dashboard/admin');
        } else if (roles.includes('doctor')) {
          this.router.navigateByUrl('/dashboard/doctor');
        } else {
          this.router.navigateByUrl('/dashboard/patient');
        }
      },
      error: (err) => {
        console.error('Erreur login:', err);
        alert('Identifiants incorrects ou erreur serveur.');
      }
    });
  }
}
