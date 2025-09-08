import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Medecin {
  id: number;
  name: string;
  lieu?: string;
}

export interface Specialite {
  id: number;
  nom: string;
  medecins: Medecin[];
}

@Injectable({
  providedIn: 'root'
})
export class DoctorService {
  private apiUrl = 'http://127.0.0.1:8000/api';

  constructor(private http: HttpClient) {}

  private getAuthHeaders(): { headers: HttpHeaders } {
    const token = localStorage.getItem('token') || '';
    return {
      headers: new HttpHeaders({
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      })
    };
  }

  // =======================
  // ADMIN
  // =======================
  getSpecialites(): Observable<Specialite[]> {
    return this.http.get<Specialite[]>(
      `${this.apiUrl}/admin/specialites`,
      this.getAuthHeaders()
    );
  }

  getMedecins(): Observable<Medecin[]> {
    return this.http.get<Medecin[]>(
      `${this.apiUrl}/admin/medecins`,
      this.getAuthHeaders()
    );
  }

  // =======================
  // PATIENT (création RDV)
  // =======================
  getMedecinsForPatients(): Observable<{ status: string; data: Specialite[] }> {
    return this.http.get<{ status: string; data: Specialite[] }>(
      `${this.apiUrl}/medecins/patient`,
      this.getAuthHeaders()
    );
  }

  prendreRendezvous(data: any): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/rendezvous`,
      data,
      this.getAuthHeaders()
    );
  }

  // --- Mettre à jour un rendez-vous existant ---
  updateRendezvous(id: number, data: any): Observable<any> {
    return this.http.put(
      `${this.apiUrl}/rendezvous/${id}`,
      data,
      this.getAuthHeaders()
    );
  }

  // --- Récupérer un rendez-vous par ID ---
  getRendezvousById(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/rendezvous/${id}`, this.getAuthHeaders());
  }

  payer(montant: number): Observable<{ client_secret: string }> {
    return this.http.post<{ client_secret: string }>(
      `${this.apiUrl}/paiement/payer`,
      { montant },
      this.getAuthHeaders()
    );
  }

  getRendezvous(): Observable<{ success: boolean; rendezvous: any[] }> {
    return this.http.get<{ success: boolean; rendezvous: any[] }>(
      `${this.apiUrl}/rendezvous`,
      this.getAuthHeaders()
    );
  }

 telechargerPdf(id: number): Observable<Blob> {
  return this.http.get(`${this.apiUrl}/rendezvous/${id}/pdf`, {
    headers: this.getAuthHeaders().headers,
    responseType: 'blob'
  });
}


  marquerPaye(id: number): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/rendezvous/${id}/payer-au-cabinet`,
      {},
      this.getAuthHeaders()
    );
  }
  
getReference(id: number): string {
    const year = new Date().getFullYear();
    const seq = id.toString().padStart(4, '0'); // format 0001, 0014...
    return `RSV-${year}-${seq}`;
  }
  // =======================
  // DOCTOR (dashboard)
  // =======================
  getDoctorDashboard(): Observable<any> {
    return this.http.get(`${this.apiUrl}/doctor/dashboard`, this.getAuthHeaders());
  }

  // =======================
  // AUTH
  // =======================
  logout(): Observable<any> {
    return this.http.post(`${this.apiUrl}/logout`, {}, this.getAuthHeaders());
  }
  
}
