import { Injectable } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { Observable } from 'rxjs';


@Injectable({
  providedIn: 'root',
})
export class ChatService {
  private socket: Socket;
  private baseUrl = 'http://localhost:3000';

  constructor() {
    this.socket = io(this.baseUrl);
  }

  register(username: string) {
    this.socket.emit('register', username);
  }

  sendMessage(from: string, to: string, message: string) {
    this.socket.emit('private-message', { from, to, message });
  }

 async getChatHistory(user1: string, user2: string) {
    const response = await fetch('http://localhost:3000/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user1, user2}),
    });

    if (!response.ok) {
      console.log('foffo');
    }

    const result = await response.json();
    console.log(result);
    return result
    // return this.http.get<any[]>(`${this.baseUrl}/messages/${user1}/${user2}`);
  }

  onMessage(): Observable<{ from: string,to:string, message: string }> {
    return new Observable(observer => {
      console.log("wanna be my ch")
      this.socket.on('private-message', (data) => {
        console.log(data)
        observer.next(data);
      });
    });
  }


}
