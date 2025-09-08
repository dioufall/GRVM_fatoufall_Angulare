export interface RendezVous {
  id?: number;
  patient_id?: number;
  medecin_id: number;
  specialite_id: number;
  date_heure: string;

  nom: string;
  prenom: string;
  sexe: 'F' | 'M';
  age: number;
  poids: number;

  email?: string;
  telephone?: string;

  mode_paiement: 'en_ligne' | 'au_cabinet';
  statut_paiement?: 'en_attente' | 'payé';
  statut?: string;

  allergies?: string[];
  suivi_medical?: 'oui' | 'non';
  raison_suivi?: string;

  medicaments?: 'oui' | 'non';
  liste_medicaments?: string;

  alcool?: string;
  fumeur?: string;

  created_at?: string;
  updated_at?: string;
}
