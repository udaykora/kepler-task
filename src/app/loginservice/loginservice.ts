import { Injectable, inject } from '@angular/core';
import { getAuth, createUserWithEmailAndPassword, User } from 'firebase/auth';
import { signInWithEmailAndPassword } from '@angular/fire/auth';

import { HttpClient } from '@angular/common/http';

import {
  collectionData,
  Firestore,
  updateDoc,
  doc,
  addDoc,
  getDoc,
  setDoc,
} from '@angular/fire/firestore';
import {
  collection,
  query,
  where,
  getDocs,
  deleteDoc,
} from '@firebase/firestore';
import { BehaviorSubject, Observable } from 'rxjs';
import { Router } from '@angular/router';
import { Auth } from '@angular/fire/auth';
import { post } from 'jquery';

@Injectable({ providedIn: 'root' })
export class SidebarService {
 

  

  
  userid: string = '';
  mail: string = '';
  firestore = inject(Firestore);
  toolscollection = collection(this.firestore, 'resumedata');
  private sidebarData = new BehaviorSubject<any>(null);
  private email = new BehaviorSubject<any>(null);
  private previewdatasend = new BehaviorSubject<any>(null);
  private resumedata = new BehaviorSubject<any>(null);
  private id = new BehaviorSubject<any>(null);
  private signinemail = new BehaviorSubject<any>(null);
  private resetpasswordmail = new BehaviorSubject<any>(null);
  private chatboxopen = new BehaviorSubject<any>(null);

  sidebarData$ = this.sidebarData.asObservable();
  email$ = this.email.asObservable();
  previewdatasend$ = this.previewdatasend.asObservable();
  resumedata$ = this.resumedata.asObservable();
  id$ = this.id.asObservable();
  signinemail$ = this.signinemail.asObservable();
  resetpasswordmail$ = this.resetpasswordmail.asObservable();
  chatboxopen$ = this.chatboxopen.asObservable();

  sendData(data: any) {
    this.sidebarData.next(data);
  }

  sendemail(data: any) {
    this.email.next(data);
    this.mail = data;
  }

  sendpreviewdata(data: any) {
    this.previewdatasend.next(data);
    setTimeout(() => {
      console.log(this.previewdatasend);
    }, 4000);
  }

  getresumedata(): Observable<any[]> {
    return collectionData(this.toolscollection, {
      idField: 'id',
    }) as Observable<any[]>;
  }

  async addResume(data: any) {
    const resumeCollection = collection(this.firestore, 'resumedata');
    const addoc = await addDoc(resumeCollection, data);
    this.userid = addoc.id;
    return addoc;
  }

  async deleteresume() {
    if (!this.userid) {
      throw new Error('User ID is not set. Cannot delete resume.');
    }
    const docRef = doc(this.firestore, 'resumedata', this.userid);
    await deleteDoc(docRef);
  }

  async loginWithEmailAndPassword(
    Email: string,
    Password: string
  ): Promise<any> {
    const response = await fetch('http://localhost:3000/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ Email, Password }),
    });

    if (!response.ok) {
      console.log('foffo');
    }

    const result = await response.json();
    console.log(result);
    this.resumedata.next(result.user);
    if (result.success) this.id.next(result.user.urlid);
    return result;
  }

  async getdatabyid(id: string): Promise<any> {
    console.log(id);
    const response1 = await fetch('http://localhost:3000/getdatabyid', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });

    if (!response1.ok) {
      console.log('foffo');
    }

    const result = await response1.json();
    console.log(result);
    this.resumedata.next(result.user);
    return result;
  }

  async updateResumeDetailsById(
    updatedResumeDetails: any,
    user_ids: any
  ): Promise<void> {
    console.log(user_ids);
    console.log('hiiiiiiiiiiiii');
    let response4 = await fetch('http://localhost:3000/updatedetails', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ updatedResumeDetails, user_ids }),
    });

    const res = await response4.json();
    return res;
  }

  async changeuserid(id: any): Promise<void> {
    let response3 = await fetch('http://localhost:3000/changeuserid', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });

    const result = await response3.json();
    console.log(result);
    return result;
  }

  async newemailsearch(email: string): Promise<{ exists: boolean }> {
    try {
      const response = await fetch('http://localhost:3000/emailcheck', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      console.log('Email check result:', result);
      return result;
    } catch (error) {
      console.error('Error checking email:', error);
      throw error;
    }
  }
  async signinproc(email: any): Promise<any> {
    this.signinemail.next(email);
  }

  async createacc(email: any, password: any): Promise<any> {
    const response = await fetch('http://localhost:3000/createacc', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    console.log(result);
    return result;
  }

  async resetpassword(email: any): Promise<any> {
    this.resetpasswordmail.next(email);
  }

  async resetpasswordfun(email: string, newPassword: string): Promise<void> {
    const response = await fetch('http://localhost:3000/resetpass', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, newPassword }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const result = await response.json();
    console.log(result);
    return result;
  }

  chatboxfun(value: any) {
    this.chatboxopen.next(value);
    console.log(value);
  }

  async emailsget(): Promise<any> {
    const response4 = await fetch('http://localhost:3000/getemails', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: this.mail }),
    });

    if (!response4.ok) {
      throw new Error(`HTTP error! status: ${response4.status}`);
    }

    const result = await response4.json();
    console.log(result);
    return result;
  }

  
}
