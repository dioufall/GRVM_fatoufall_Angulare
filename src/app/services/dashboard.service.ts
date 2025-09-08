import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private apiUrl = 'http://127.0.0.1:8000/api'; // <-- URL correcte de l'API Laravel

  constructor(private http: HttpClient) {}

  private getAuthHeaders(): { headers: HttpHeaders } {
    const token = localStorage.getItem('token') || '';
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    return { headers };
  }

  // Dashboard patient
  getPatientDashboard(): Observable<any> {
    return this.http.get(`${this.apiUrl}/patient/dashboard`, this.getAuthHeaders());
  }

  // Dashboard médecin
  getDoctorDashboard(): Observable<any> {
    return this.http.get(`${this.apiUrl}/doctor/dashboard`, this.getAuthHeaders());
  }

  // Dashboard admin
  getAdminDashboard(): Observable<any> {
    return this.http.get(`${this.apiUrl}/admin/dashboard`, this.getAuthHeaders());
  }
}
