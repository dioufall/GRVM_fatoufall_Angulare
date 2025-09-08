import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

// Définition de l'interface RendezVous
export interface RendezVous {
  id: number;
  date_heure: string;
  statut: string;
  medecin: { name: string };
  specialite: { nom: string };
}

@Injectable({ providedIn: 'root' })
export class RendezVousService {
  private apiUrl = 'http://127.0.0.1:8000/api'; // URL de ton backend Laravel

  constructor(private http: HttpClient) {}

  private getHeaders(): { headers: HttpHeaders; withCredentials: boolean } {
    return {
      headers: new HttpHeaders({
        'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
      }),
      withCredentials: true
    };
  }

  getRendezvousById(id: number): Observable<RendezVous> {
    return this.http.get<RendezVous>(`${this.apiUrl}/rendezvous/${id}`, this.getHeaders());
  }

  // Créer ou modifier un rendez-vous
  sauvegarderRDV(data: any, rdvId?: number): Observable<RendezVous> {
    if (rdvId) {
      // Modification
      return this.http.put<RendezVous>(`${this.apiUrl}/rendezvous/${rdvId}`, data, this.getHeaders());
    }
    // Création
    return this.http.post<RendezVous>(`${this.apiUrl}/rendezvous`, data, this.getHeaders());
  }

  getReference(id: number): string {
    const year = new Date().getFullYear();
    const seq = id.toString().padStart(4, '0'); // 0001, 0014...
    return `RSV-${year}-${seq}`;
  }

  // Lister les rendez-vous de l'utilisateur
  listerRDV(): Observable<RendezVous[]> {
    return this.http.get<RendezVous[]>(`${this.apiUrl}/rendezvous`, this.getHeaders());
  }

  // Supprimer un rendez-vous
  supprimerRDV(rdvId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/rendezvous/${rdvId}`, this.getHeaders());
  }

  // Marquer comme payé au cabinet
  payerAuCabinet(rdvId: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/rendezvous/${rdvId}/payer-au-cabinet`, {}, this.getHeaders());
  }

  // Télécharger le PDF
  telechargerPDF(rdvId: number): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/rendezvous/${rdvId}/pdf`, {
      headers: new HttpHeaders({
        'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
      }),
      responseType: 'blob',
      withCredentials: true
    });
  }

  // Historique des rendez-vous passés
  getHistoriqueRendezVous(): Observable<RendezVous[]> {
    return this.http.get<RendezVous[]>(`${this.apiUrl}/rendezvous/historique`, this.getHeaders());
  }
}
