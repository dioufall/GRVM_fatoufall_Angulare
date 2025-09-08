import { Component, OnInit } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Router } from '@angular/router';
import { DoctorService } from '../../services/doctor.service';

@Component({
  selector: 'app-rendezvous-list',
  templateUrl: './rendezvous-list.component.html',
  styleUrls: ['./rendezvous-list.component.css'] 
})
export class RendezvousListComponent implements OnInit {
  rendezvous: any[] = [];
  rdvSelectionne: any = null;

  constructor(
    private http: HttpClient,
    private doctorService: DoctorService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.chargerRendezvous();
  }

  chargerRendezvous() {
    this.doctorService.getRendezvous().subscribe({
      next: (res) => {
        if (res.success) {
          this.rendezvous = res.rendezvous.map(rdv => ({
            ...rdv,
            statut_paiement: rdv.mode_paiement === 'en_ligne' ? 'payé' : 'en_attente',
            statut: rdv.mode_paiement === 'en_ligne' ? 'payé' : 'en_attente'
          }));
        } else {
          console.error('Erreur backend : rendezvous non récupérés');
        }
      },
      error: (err) => console.error('Erreur chargement rendez-vous', err)
    });
  }

  voirDetails(rdv: any) {
    this.rdvSelectionne = rdv;
    const modal = new (window as any).bootstrap.Modal(
      document.getElementById('detailsModal')
    );
    modal.show();
  }
getReference(id: number): string {
  const year = new Date().getFullYear();
  const seq = id.toString().padStart(4, '0'); // format 0001, 0014...
  return `RSV-${year}-${seq}`;
}

 telechargerPdf(rdvId: number) {
  this.doctorService.telechargerPdf(rdvId).subscribe({
    next: (res) => {
      const blob = new Blob([res], { type: 'application/pdf' });

      // Utiliser la méthode getReference du service
      const reference = this.getReference(rdvId);

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Medical_${reference}.pdf`; // Nom final du fichier
      a.click();
      window.URL.revokeObjectURL(url);
    },
    error: (err) => console.error('Erreur téléchargement PDF', err)
  });
}


  marquerPaye(id: number) {
    const headers = new HttpHeaders({
      'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
    });

    this.http.post(`http://127.0.0.1:8000/api/rendezvous/${id}/payer-au-cabinet`, {}, { headers })
      .subscribe({
        next: () => this.chargerRendezvous(),
        error: (err) => console.error('Erreur paiement', err)
      });
  }

  // 🔹 Supprimer un rendez-vous
  supprimerRdv(id: number) {
    if (!confirm('Voulez-vous vraiment supprimer ce rendez-vous ?')) return;

    const headers = new HttpHeaders({
      'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
    });

    this.http.delete(`http://127.0.0.1:8000/api/rendezvous/${id}`, { headers })
      .subscribe({
        next: () => {
          this.rendezvous = this.rendezvous.filter(r => r.id !== id);
          alert('Rendez-vous supprimé avec succès.');
        },
        error: (err) => console.error('Erreur suppression rendez-vous', err)
      });
  }
// Dans ton component
fermerModal() {
  this.rdvSelectionne = null; // masque le modal
}

  // 🔹 Modifier un rendez-vous (redirige vers le formulaire)
 modifierRdv(rdv: any) {
  this.router.navigate(['/appointments/edit', rdv.id]);
}

}
