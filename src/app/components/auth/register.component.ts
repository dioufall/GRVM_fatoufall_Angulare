import { Component } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html', // fichier HTML dans le même dossier
  styleUrls: ['./register.component.css'],
})
export class RegisterComponent {

  registerForm: FormGroup = new FormGroup({
    name: new FormControl('', [Validators.required, Validators.maxLength(255)]),
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required, Validators.minLength(6)]),
    password_confirmation: new FormControl('', [Validators.required])
  });

  constructor(private authService: AuthService, private router: Router) {}

  onSubmit() {
    if (this.registerForm.invalid) {
      alert('Veuillez remplir correctement tous les champs.');
      return;
    }

    this.authService.register(this.registerForm.value).subscribe({
      next: (res) => {
        alert('Inscription réussie ! Vous pouvez maintenant vous connecter.');
        this.router.navigateByUrl('/login');
      },
      error: (err) => {
        console.error(err);
        if (err.status === 422 && err.error.errors) {
          const messages = Object.values(err.error.errors).flat().join('\n');
          alert(messages);
        } else {
          alert('Erreur lors de l\'inscription.');
        }
      }
    });
  }
}
