import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, switchMap, throwError } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private apiUrl = 'http://127.0.0.1:8000/api/admin';

  constructor(private http: HttpClient) {}

  // ----------------- Liste des spécialités -----------------
  getSpecialites(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/specialites`, { withCredentials: true });
  }

  // ----------------- Création d'un utilisateur -----------------
  createUser(data: any): Observable<any> {
    if (!data.role || (data.role !== 'admin' && data.role !== 'doctor')) {
      return throwError(() => new Error('Rôle invalide'));
    }

    // Obtenir le cookie CSRF avant le POST
    return this.http.get('http://127.0.0.1:8000/sanctum/csrf-cookie', { withCredentials: true })
      .pipe(
        switchMap(() => {
          const url = data.role === 'doctor' ? `${this.apiUrl}/medecins` : `${this.apiUrl}/users`;
          return this.http.post(url, data, { withCredentials: true });
        })
      );
  }

  // ----------------- Récupérer tous les utilisateurs -----------------
  getUsers(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/users`, { withCredentials: true });
  }

  // ----------------- Déconnexion -----------------
  logout(): Observable<any> {
    // Obtenir le cookie CSRF avant de POST logout
    return this.http.get('http://127.0.0.1:8000/sanctum/csrf-cookie', { withCredentials: true })
      .pipe(
        switchMap(() => this.http.post('http://127.0.0.1:8000/api/logout', {}, { withCredentials: true }))
      );
  }
}
