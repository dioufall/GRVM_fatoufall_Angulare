import { Component, OnInit, AfterViewInit } from '@angular/core';
import { loadStripe, Stripe } from '@stripe/stripe-js';
import { DoctorService, Specialite, Medecin } from '../../services/doctor.service';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-rendezvous-create',
  templateUrl: './rendezvous-create.component.html',
  styleUrls: ['./rendezvous-create.component.css']
})
export class RendezvousCreateComponent implements OnInit, AfterViewInit {
  specialites: Specialite[] = [];
  medecins: Medecin[] = [];
  selectedSpecialiteId: number | null = null;
  selectedMedecinId: number | null = null;

  nom = '';
  prenom = '';
  sexe = '';
  age: number | null = null;
  poids: number | null = null;
  email = '';
  telephone = '';
  date_heure = '';
  selectedModePaiement = '';
  statutPaiement = 'en_attente';

  stripe: Stripe | null = null;
  card: any;
  montant = 10000;
  submitting = false;

  private toutesSpecialites: Specialite[] = [];
  rdvId: number | null = null; // pour l'édition

  constructor(private doctorService: DoctorService, private route: ActivatedRoute) {}

  ngOnInit() {
    this.chargerSpecialites();

    // Vérifier si on est en mode édition
    this.rdvId = Number(this.route.snapshot.paramMap.get('id'));
    if (this.rdvId) {
      this.doctorService.getRendezvousById(this.rdvId).subscribe({
        next: res => {
          const rdv = res;
          this.selectedSpecialiteId = rdv.specialite_id;
          this.selectedMedecinId = rdv.medecin_id;
          this.nom = rdv.nom;
          this.prenom = rdv.prenom;
          this.sexe = rdv.sexe;
          this.age = rdv.age;
          this.poids = rdv.poids;
          this.email = rdv.email;
          this.telephone = rdv.telephone;
          this.date_heure = rdv.date_heure ? rdv.date_heure.replace(' ', 'T') : '';
          this.selectedModePaiement = rdv.mode_paiement;
          this.statutPaiement = rdv.statut_paiement;
          this.filtrerMedecins();
        },
        error: err => console.error('Erreur chargement rendez-vous pour édition :', err)
      });
    }
  }

  async ngAfterViewInit() {
    try {
      this.stripe = await loadStripe('pk_test_51S17tHEPxz4PL1T9Ru3bE4a3A96KS8A8xm60Yvy571Do3jDlYpzQz9y1viW2fRVEM5VREJryHqxSXTIsTnLRpUYJ00pGN5lTsN');
      if (!this.stripe) {
        console.error('Erreur : Stripe.js n’a pas pu être chargé.');
        return;
      }
      console.log('Stripe chargé avec succès !');
    } catch (err) {
      console.error('Erreur lors du chargement de Stripe :', err);
    }
  }

  chargerSpecialites() {
    this.doctorService.getMedecinsForPatients().subscribe({
      next: res => {
        this.toutesSpecialites = res.data;
        this.specialites = this.toutesSpecialites.map(s => ({
          id: s.id,
          nom: s.nom,
          medecins: s.medecins
        }));
      },
      error: err => console.error('Erreur chargement spécialités :', err)
    });
  }

  filtrerMedecins() {
    const id = Number(this.selectedSpecialiteId);
    this.medecins = id ? this.toutesSpecialites.find(s => s.id === id)?.medecins || [] : [];
    this.selectedMedecinId = null;
  }

  async monterCarteStripe() {
    if (!this.stripe) return;

    const tryMount = () => {
      const cardDiv = document.getElementById('card-element');
      if (cardDiv && !this.card) {
        const elements = this.stripe!.elements();
        this.card = elements.create('card', {
          style: {
            base: {
              fontSize: '16px',
              color: '#32325d',
              fontFamily: '"Helvetica Neue", Helvetica, sans-serif',
              '::placeholder': { color: '#a0aec0' }
            },
            invalid: { color: '#fa755a' }
          }
        });
        this.card.mount(cardDiv);
      } else if (!cardDiv) {
        setTimeout(tryMount, 50);
      }
    };

    tryMount();
  }

  onChangeModePaiement() {
    this.statutPaiement = this.selectedModePaiement === 'au_cabinet' ? 'payé' : 'en_attente';
    if (this.selectedModePaiement === 'en_ligne') setTimeout(() => this.monterCarteStripe(), 0);
  }

  async payerEnLigne(): Promise<boolean> {
    if (!this.stripe || !this.card) return false;

    try {
      const res: any = await this.doctorService.payer(this.montant).toPromise();
      const clientSecret = res?.data?.client_secret;
      if (!clientSecret) throw new Error('Client secret introuvable.');

      const result = await this.stripe.confirmCardPayment(clientSecret, {
        payment_method: { card: this.card }
      });

      if (result.error) {
        alert(result.error.message);
        return false;
      } else if (result.paymentIntent?.status === 'succeeded') {
        this.statutPaiement = 'payé';
        alert('Paiement réussi ✅');
        return true;
      }
    } catch (err) {
      console.error('Erreur paiement en ligne :', err);
      alert('Erreur lors du paiement');
    }
    return false;
  }

  async soumettre() {
    if (!this.selectedSpecialiteId || !this.selectedMedecinId) {
      alert('Veuillez sélectionner une spécialité et un médecin.');
      return;
    }

    if (this.selectedModePaiement === 'en_ligne' && this.statutPaiement !== 'payé') {
      const payé = await this.payerEnLigne();
      if (!payé) return;
    }

    this.submitting = true;

    const payload = {
      specialite_id: Number(this.selectedSpecialiteId),
      medecin_id: Number(this.selectedMedecinId),
      nom: this.nom,
      prenom: this.prenom,
      sexe: this.sexe,
      age: Number(this.age),
      poids: Number(this.poids),
      email: this.email || null,
      telephone: this.telephone || null,
      date_heure: this.date_heure ? this.date_heure.replace('T', ' ') : null,
      mode_paiement: this.selectedModePaiement,
      statut_paiement: this.statutPaiement
    };

    try {
      if (this.rdvId) {
        // Mode édition
        await this.doctorService.updateRendezvous(this.rdvId, payload).toPromise();
        alert('Rendez-vous modifié avec succès !');
      } else {
        // Mode création
        await this.doctorService.prendreRendezvous(payload).toPromise();
        alert('Rendez-vous enregistré avec succès !');
      }

      // Redirection après succès
      window.location.href = '/appointments/list';
    } catch (err: any) {
      console.error('Erreur lors de l\'enregistrement :', err);
      alert('Erreur lors de l\'enregistrement : ' + (err.error?.message || err.message));
    } finally {
      this.submitting = false;
    }
  }
}
