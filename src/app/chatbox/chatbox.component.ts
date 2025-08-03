import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ChatService } from '../services/chat.service';

interface User {
  id: number;
  name: string;
}

interface Message {
  sender: any;
  receiver: any;
  content: string;
  timestamp: Date;
}

import {
  Database,
  ref,
  push,
  onChildAdded,
  query,
  orderByChild,
  onValue,
} from '@angular/fire/database';
import { SidebarService } from '../loginservice/loginservice';
import { from } from 'rxjs';

@Component({
  selector: 'app-chatbox',
  imports: [CommonModule, FormsModule],
  templateUrl: './chatbox.component.html',
  styleUrl: './chatbox.component.css',
})
export class ChatboxComponent implements OnInit {
  constructor(
    private sidebarservice: SidebarService,
    private db: Database,
    private chatservice: ChatService
  ) {}

  ngOnInit(): void {
    this.sidebarservice.emailsget().then((data) => {
      this.users = data.emails;
      console.log(this.users);
    });

    this.chatservice.onMessage().subscribe((data) => {
      if (data.from == this.selectedUser) {
        this.messages.push({
          from: data.from,
          to: data.to,
          message: data.message,
        });
        console.log(this.messages);
      }
    });

    this.sidebarservice.email$.subscribe((data) => {
      this.currentUser = data;
      this.chatservice.register(data);
    });
  }
  currentUser = 'uday';
  selectedUser: any | null = null;
  messageText = '';
  showChatbox = true;

  users: any[] = [];

  messages: any = [];

  get filteredMessages(): Message[] {
    if (this.selectedUser === null) return [];
    return this.messages.filter(
      (msg: any) =>
        (msg.sender === this.currentUser &&
          msg.receiver === this.selectedUser) ||
        (msg.sender === this.selectedUser && msg.receiver === this.currentUser)
    );
  }

  async getmessage() {
    this.chatservice
      .getChatHistory(this.currentUser, this.selectedUser)
      .then((data) => {
        this.messages = data.messages;
      });
  }

  getSenderName(senderId: any): string {
    if (senderId === this.currentUser) return 'You';
    const user = this.users.find((u) => u.id === senderId);
    return user ? user.name : 'Unknown';
  }

  sendMessage() {
    this.messages.push({
      from: this.currentUser,
      to: this.selectedUser,
      message: this.messageText,
    });

    this.chatservice.sendMessage(
      this.currentUser,
      this.selectedUser,
      this.messageText
    );
    this.messageText = '';
  }

  closeChatbox() {
    this.sidebarservice.chatboxfun(false);
  }
}
