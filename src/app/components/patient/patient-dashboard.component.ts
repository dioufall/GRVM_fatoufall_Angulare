import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { PatientService } from '../../services/patient.service';

@Component({
  selector: 'app-patient-dashboard',
  templateUrl: './patient-dashboard.component.html',
  styleUrls: ['./patient-dashboard.component.css']
})
export class PatientDashboardComponent implements OnInit {

  patients: any[] = [];
  message: string = '';

  constructor(private patientService: PatientService, private router: Router) {}

  ngOnInit(): void {
    this.getAllPatients();
  }

  getAllPatients() {
    this.patientService.getAllPatients().subscribe(
      (data: any) => {
        this.patients = data.patients;
        console.log(this.patients);
      },
      (error) => {
        console.error("Erreur lors du chargement des patients", error);
        this.message = '❌ Impossible de charger la liste des patients';
      }
    );
  }

  deletePatient(id: number) {
    if (!confirm('Voulez-vous vraiment supprimer ce patient ?')) return;

    this.patientService.deletePatient(id).subscribe(
      () => {
        this.getAllPatients();
      },
      (error) => {
        console.error("Erreur lors de la suppression", error);
        this.message = '❌ Erreur lors de la suppression du patient';
      }
    );
  }
  goToChat(): void {
    this.router.navigate(['/dashboard/patient/chat']);
  }

  logout() {
    this.patientService.logout().subscribe({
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
