export interface Message {
  id: number;
  conversation_id: number;
  user_id?: number | null;
  sender: 'patient' | 'ia';
  content: string;
  created_at: string;
  updated_at: string;
}

export interface Conversation {
  id: number;
  patient_id: number;
  title?: string | null;
  messages?: Message[];
  created_at: string;
  updated_at:string;
}
