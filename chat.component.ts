import { Component, OnInit, OnDestroy, signal, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChatService, ChatMessage, SystemNotification } from '../services/chat.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './chat.component.html',
  styleUrl: './chat.component.scss'
})
export class ChatComponent implements OnInit, OnDestroy, AfterViewChecked {
  @ViewChild('messagesArea') messagesAreaRef?: ElementRef<HTMLDivElement>;

  username = '';
  messageInput = '';
  messages = signal<ChatMessage[]>([]);
  notifications = signal<SystemNotification[]>([]);
  connected = signal(false);
  showUsernameForm = signal(true);
  private shouldScroll = false;

  private msgSub?: Subscription;
  private notifSub?: Subscription;

  ngOnInit(): void {
    this.msgSub = this.chatService.messages$.subscribe((msg) => {
      this.messages.update((m) => [...m, msg]);
      this.shouldScroll = true;
    });
    this.notifSub = this.chatService.notifications$.subscribe((n) => {
      this.notifications.update((arr) => [...arr, n]);
      this.shouldScroll = true;
    });
  }

  ngAfterViewChecked(): void {
    if (this.shouldScroll && this.messagesAreaRef?.nativeElement) {
      this.messagesAreaRef.nativeElement.scrollTop = this.messagesAreaRef.nativeElement.scrollHeight;
      this.shouldScroll = false;
    }
  }

  ngOnDestroy(): void {
    this.msgSub?.unsubscribe();
    this.notifSub?.unsubscribe();
    this.chatService.disconnect();
  }

  constructor(private chatService: ChatService) {}

  joinChat(): void {
    const name = this.username.trim();
    if (!name) return;
    this.chatService.connect(name);
    this.connected.set(true);
    this.showUsernameForm.set(false);
  }

  sendMessage(): void {
    const text = this.messageInput.trim();
    if (!text || !this.username.trim()) return;
    this.chatService.sendMessage(this.username.trim(), text);
    this.messageInput = '';
  }

  formatTime(iso: string): string {
    const d = new Date(iso);
    return d.toLocaleTimeString('ro-RO', { hour: '2-digit', minute: '2-digit' });
  }
}
