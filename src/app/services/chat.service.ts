import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { map } from 'rxjs/operators';

export interface Message {
  id: number;
  sender: string; // 'patient' ou 'ia'
  content: string;
  created_at: string;
}

export interface Conversation {
  id: number;
  title: string;
  messages: Message[];
  updated_at: string;
  conversationClosed?: boolean; // flag pour savoir si la conversation est terminée
}

@Injectable({
  providedIn: 'root'
})
export class ChatService {
  private apiUrl = 'http://localhost:8000/api'; // API Laravel

  constructor(private http: HttpClient) {}

  // Récupère toutes les conversations de l'utilisateur connecté
  getConversations(): Observable<Conversation[]> {
    return this.http.get<Conversation[]>(`${this.apiUrl}/conversations`);
  }

  // Crée une nouvelle conversation
  createConversation(): Observable<Conversation> {
    return this.http.post<Conversation>(`${this.apiUrl}/conversations/new`, {});
  }

  // Envoie un message dans une conversation existante
  sendMessage(conversation: Conversation, content: string): Observable<Message[]> {
    // Vérifie si la conversation est fermée
    if (conversation.conversationClosed) {
      return throwError(() => new Error('La conversation est terminée.'));
    }

    return this.http.post<Message[]>(
      `${this.apiUrl}/conversations/send`,
      { conversation_id: conversation.id, content }
    ).pipe(
      map((messages: Message[]) => {
        // Détecte la fin de la conversation à partir du message IA
        const lastMessage = messages[messages.length - 1];
        if (lastMessage && /merci|au revoir|fin/i.test(lastMessage.content)) {
          conversation.conversationClosed = true;
        }
        return messages;
      })
    );
  }
}
