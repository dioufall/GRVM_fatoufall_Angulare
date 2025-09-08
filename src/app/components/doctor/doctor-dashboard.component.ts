import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DoctorService } from '../../services/doctor.service';

@Component({
  selector: 'app-doctor-dashboard',
  templateUrl: './doctor-dashboard.component.html',
  styleUrls: ['./doctor-dashboard.component.css']
})
export class DoctorDashboardComponent implements OnInit {

  doctor: any = null;
  appointments: any[] = [];
  patients: any[] = [];
  messages: any[] = [];
  message: string = '';

  constructor(private doctorService: DoctorService, private router: Router) {}

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard() {
    this.doctorService.getDoctorDashboard().subscribe({
      next: (res: any) => {
        if (res.status === 'success') {
          const data = res.data;
          this.doctor = data.user;
          this.appointments = data.appointments;
          this.patients = data.patients;
          this.messages = data.messages;
        } else {
          this.message = '❌ ' + (res.message || 'Erreur lors du chargement du dashboard');
        }
      },
      error: (err) => {
        console.error('Erreur dashboard médecin', err);
        this.message = '❌ Impossible de charger le dashboard';
      }
    });
  }

  logout() {
    this.doctorService.logout().subscribe({
      next: () => {
        localStorage.removeItem('token'); // supprime le token
        this.router.navigateByUrl('/login'); // redirige vers login
      },
      error: (err) => {
        console.error('Erreur lors de la déconnexion', err);
        this.message = '❌ Impossible de se déconnecter';
      }
    });
  }

}
