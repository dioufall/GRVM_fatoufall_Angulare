import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule, HTTP_INTERCEPTORS } from '@angular/common/http';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';

import { ChatPatientComponent } from './components/patient/chat-patient.component';

// Composants Auth
import { LoginComponent } from './components/auth/login.component';
import { RegisterComponent } from './components/auth/register.component';

// Dashboards
import { PatientDashboardComponent } from './components/patient/patient-dashboard.component';
import { AdminDashboardComponent } from './components/admin/admin-dashboard.component';
import { DoctorDashboardComponent } from './components/doctor/doctor-dashboard.component';
import { CreateUserComponent } from './components/admin/create-user.component';

// Composants Rendez-vous
import { RendezvousCreateComponent } from './components/patient/rendezvous-create.component';

import { RendezvousListComponent } from './components/patient/rendezvous-list.component';
import { HistoriqueComponent } from './components/patient/historique.component';
// Interceptor
import { AuthInterceptor } from './interceptors/auth.interceptor';

@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    RegisterComponent,
    PatientDashboardComponent,
    AdminDashboardComponent,
    DoctorDashboardComponent,
    CreateUserComponent,
    ChatPatientComponent,
    RendezvousCreateComponent, // ⚡ Ajouter le composant rendez-vous ici
    RendezvousListComponent,
     HistoriqueComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    HttpClientModule,
    FormsModule,
    ReactiveFormsModule
  ],
  providers: [
    { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true }
  ],
  bootstrap: [AppComponent]
})
export class AppModule {}
