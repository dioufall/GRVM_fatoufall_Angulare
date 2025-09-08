import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class PaiementService {
  constructor(private http: HttpClient) {}

  creerPaymentIntent(montant: number): Observable<any> {
    return this.http.post('/paiement/payer', { montant });
  }

  confirmerPaiement(rdvId: number): Observable<any> {
    return this.http.post('/paiement/confirmer', { rendezvous_id: rdvId });
  }
}
