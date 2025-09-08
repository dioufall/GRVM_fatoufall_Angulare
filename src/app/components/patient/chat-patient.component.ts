import { Component, OnInit, ViewChild, ElementRef } from '@angular/core';
import { ConversationService } from '../../services/conversation.service';
import { Conversation, Message } from '../../models/chat.models';

@Component({
  selector: 'app-chat-patient',
  templateUrl: './chat-patient.component.html',
})
export class ChatPatientComponent implements OnInit {

  conversations: Conversation[] = [];
  currentConversation: Conversation | null = null;
  newMessage: string = '';
  loading: boolean = false;
  errorMessage: string = '';
  successMessage: string = '';

  @ViewChild('chatBox') chatBox!: ElementRef;

  constructor(private conversationService: ConversationService) {}

  ngOnInit(): void {
    this.loadConversations();
  }

  // Charger toutes les conversations
  loadConversations() {
    this.conversationService.getConversations().subscribe({
      next: (convs) => {
        this.conversations = convs;

        // Si aucune conversation, on ne sélectionne rien
        if (this.conversations.length > 0) {
          this.selectConversation(this.conversations[0].id);
        }
      },
      error: (err) => {
        console.error('Erreur chargement conversations', err);
        this.errorMessage = 'Impossible de charger vos conversations';
      }
    });
  }

  // Créer une nouvelle conversation et la sélectionner
  createConversation() {
    this.conversationService.createConversation().subscribe({
      next: (conv) => {
        this.conversations.push(conv);
        this.selectConversation(conv.id);
        this.successMessage = 'Nouvelle conversation créée';
        this.errorMessage = '';
      },
      error: (err) => {
        console.error('Erreur création conversation', err);
        this.errorMessage = 'Impossible de créer la conversation';
        this.successMessage = '';
      }
    });
  }

  // Sélectionner une conversation
  selectConversation(conversationId: number) {
    this.currentConversation = this.conversations.find(c => c.id === conversationId) || null;

    if (this.currentConversation) {
      this.loadMessages(this.currentConversation.id);
    } else {
      this.errorMessage = 'Conversation introuvable';
    }
  }

  // Charger les messages d’une conversation
  loadMessages(conversationId: number) {
    this.conversationService.getMessages(conversationId).subscribe({
      next: (msgs) => {
        if (this.currentConversation) this.currentConversation.messages = msgs;
        setTimeout(() => this.scrollToBottom(), 100);
      },
      error: (err) => {
        console.error('Erreur chargement messages', err);
        this.errorMessage = 'Impossible de charger les messages';
      }
    });
  }

  // Envoyer un message
  sendMessage() {
    if (!this.newMessage.trim()) {
      this.errorMessage = 'Veuillez saisir un message';
      return;
    }
    if (!this.currentConversation) {
      this.errorMessage = 'Veuillez sélectionner une conversation';
      return;
    }

    this.loading = true;
    this.conversationService.sendMessage(this.currentConversation.id, this.newMessage).subscribe({
      next: (msg: Message) => {
        if (!this.currentConversation!.messages) this.currentConversation!.messages = [];
        this.currentConversation!.messages.push(msg);
        this.newMessage = '';
        this.loading = false;
        this.successMessage = 'Message envoyé';
        this.errorMessage = '';
        setTimeout(() => this.scrollToBottom(), 100);
      },
      error: (err) => {
        console.error('Erreur envoi message', err);
        this.errorMessage = 'Impossible d’envoyer le message';
        this.loading = false;
      }
    });
  }

  scrollToBottom() {
    if (this.chatBox) {
      this.chatBox.nativeElement.scrollTop = this.chatBox.nativeElement.scrollHeight;
    }
  }
}
