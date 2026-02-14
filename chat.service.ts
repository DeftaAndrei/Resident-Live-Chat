import { Injectable } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { Observable, Subject } from 'rxjs';

export interface ChatMessage {
  id: string;
  username: string;
  message: string;
  timestamp: string;
  isOwn?: boolean;
}

export interface SystemNotification {
  type: 'user_joined' | 'user_left';
  username: string;
}

@Injectable({
  providedIn: 'root'
})
export class ChatService {
  private socket: Socket | null = null;
  private readonly apiUrl = 'http://localhost:3000';

  private messagesSubject = new Subject<ChatMessage>();
  private notificationsSubject = new Subject<SystemNotification>();
  private connectionId: string | null = null;

  messages$ = this.messagesSubject.asObservable();
  notifications$ = this.notificationsSubject.asObservable();

  connect(username: string): void {
    if (this.socket?.connected) return;
    this.socket = io(this.apiUrl, { transports: ['websocket', 'polling'] });
    this.socket.on('connect', () => {
      this.connectionId = this.socket?.id ?? null;
      this.socket?.emit('user_joined', username);
    });
    this.socket.on('chat_message', (msg: ChatMessage) => {
      msg.isOwn = msg.id === this.connectionId;
      this.messagesSubject.next(msg);
    });
    this.socket.on('user_joined', (data: { username: string }) => {
      this.notificationsSubject.next({ type: 'user_joined', username: data.username });
    });
    this.socket.on('user_left', (data: { username: string }) => {
      this.notificationsSubject.next({ type: 'user_left', username: data.username });
    });
  }

  sendMessage(username: string, message: string): void {
    if (!this.socket?.connected) return;
    this.socket.emit('chat_message', {
      username,
      message,
      timestamp: new Date().toISOString()
    });
  }

  disconnect(): void {
    this.socket?.disconnect();
    this.socket = null;
    this.connectionId = null;
  }

  isConnected(): boolean {
    return this.socket?.connected ?? false;
  }
}
