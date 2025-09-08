import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

// Auth
import { LoginComponent } from './components/auth/login.component';
import { RegisterComponent } from './components/auth/register.component';

import { ChatPatientComponent } from './components/patient/chat-patient.component';

// Dashboards
import { PatientDashboardComponent } from './components/patient/patient-dashboard.component';
import { AdminDashboardComponent } from './components/admin/admin-dashboard.component';
import { DoctorDashboardComponent } from './components/doctor/doctor-dashboard.component';
import { CreateUserComponent } from './components/admin/create-user.component';

// Rendez-vous
import { RendezvousCreateComponent } from './components/patient/rendezvous-create.component';
import { RendezvousListComponent } from './components/patient/rendezvous-list.component';
import { HistoriqueComponent } from './components/patient/historique.component';
const routes: Routes = [
  // Auth
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },

  // Rendez-vous
  { path: 'appointments', component: PatientDashboardComponent }, // Liste des rendez-vous
  { path: 'appointments/create', component: RendezvousCreateComponent }, // Création de rendez-vous
 { path: 'appointments/list', component: RendezvousListComponent },
  { path: 'dashboard/patient/chat', component: ChatPatientComponent},
  { path: 'appointments/edit/:id', component: RendezvousCreateComponent }, // édition
{ path: 'historique', component: HistoriqueComponent }, 
  // Dashboards
  { path: 'dashboard/patient', component: PatientDashboardComponent },
  { path: 'dashboard/admin', component: AdminDashboardComponent },
  { path: 'dashboard/doctor', component: DoctorDashboardComponent },

  // Admin
  { path: 'create-user', component: CreateUserComponent },

  // Redirections
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: '**', redirectTo: '/login', pathMatch: 'full' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}
