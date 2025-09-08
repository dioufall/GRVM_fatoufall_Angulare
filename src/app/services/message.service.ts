import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

export interface Conversation {
  id: number;
  user_id: number;
  messages: Message[];
  updated_at: string;
}

export interface Message {
  id: number;
  conversation_id: number;
  sender: 'patient' | 'ia';
  content: string;
  created_at: string;
  user: { name: string };
}

@Injectable({
  providedIn: 'root'
})
export class ConversationService {
  private apiUrl = 'http://127.0.0.1:8000/api';

  constructor(private http: HttpClient, private auth: AuthService) {}

  // ✅ Récupère toutes les conversations
  getConversations(): Observable<Conversation[]> {
    return this.http.get<Conversation[]>(
      `${this.apiUrl}/conversations`,
      this.auth.getSanctumHeaders()
    );
  }

  // ✅ Crée une nouvelle conversation
  createConversation(): Observable<Conversation> {
    return this.http.post<Conversation>(
      `${this.apiUrl}/conversations/create`,
      {},
      this.auth.getSanctumHeaders()
    );
  }

  // ✅ Envoie un message
  sendMessage(conversationId: number, content: string): Observable<Message> {
    return this.http.post<Message>(
      `${this.apiUrl}/conversations/send`,
      { conversation_id: conversationId, content },
      this.auth.getSanctumHeaders()
    );
  }
}
