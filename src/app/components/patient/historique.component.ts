import { Component, OnInit } from '@angular/core';
import { RendezVousService, RendezVous } from '../../services/rendezvous.service';

@Component({
  selector: 'app-historique',
  templateUrl: './historique.component.html',
  styleUrls: ['./historique.component.css']
})
export class HistoriqueComponent implements OnInit {
  rendezvous: RendezVous[] = [];
  loading: boolean = true;
  error: string | null = null;

  constructor(private rendezvousService: RendezVousService) {}

  ngOnInit(): void {
  this.rendezvousService.getHistoriqueRendezVous().subscribe({
    next: (data: any[]) => { // <-- 'data' est directement un tableau
      this.rendezvous = data
        .filter(r => new Date(r.date_heure) <= new Date())
        .sort((a, b) => new Date(b.date_heure).getTime() - new Date(a.date_heure).getTime());
      this.loading = false;
    },
    error: (err: any) => {
      console.error('Erreur récupération historique', err);
      this.error = 'Erreur serveur. Veuillez réessayer plus tard.';
      this.loading = false;
    }
  });
}

}
