import { Component, DoCheck, ViewChild, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { LoginsignComponent } from '../loginsign/loginsign.component';
import { FormsModule } from '@angular/forms';
import { SidebarService } from '../loginservice/loginservice';
import { RouterOutlet, RouterLink } from '@angular/router';
import { Router } from '@angular/router';
import { data } from 'jquery';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { TextFieldModule } from '@angular/cdk/text-field';
import { getAuth, verifyPasswordResetCode } from '@firebase/auth';
import isEqual from 'lodash.isequal';
import _ from 'lodash';
import { isEmpty } from 'rxjs';
import { ElementRef, AfterViewInit, QueryList, ViewChildren } from '@angular/core';

@Component({
  selector: 'app-resume',
  imports: [
    SidebarComponent,
    LoginsignComponent,
    CommonModule,
    FormsModule,
    RouterLink,
    RouterOutlet,
    TextFieldModule,
  ],
  templateUrl: './resume.component.html',
  styleUrl: './resume.component.css',
})
export class ResumeComponent implements AfterViewInit, DoCheck {
  resumeData1: any = {};
  issame: any = true;
  saveload: any = false;
  tick: any = false;
  link: any = '';
  showlinks: any = false;
  clickingfornewlink: any = true;
  buttons: any = true;
  loginstatus: any = true;
  id: any = undefined;
  rightbuttons: any = true;
  previewopen: any = true;
  useremail: any = '';
  count = 0;
  fullname: any = '';
  email: any = '';
  presentloc: any = '';
  mobileno: any = '';
  aboutyourself: any = '';
  interestshobbies: any = '';
  logincomp: any = false;
  work: string = 'grey';
  achievements1: string = 'grey';
  keyskills: string = 'grey';
  links1: string = 'grey';
  eac: string = 'grey';
  achievements: string = 'grey';
  links: string = 'grey';
  education: string = 'grey';
  previewdata: any = [];
  mail: any = '';
  oobcode: any = undefined;
  changed: Record<string, any> = {};
  original:any = null

  urlid: any = undefined;
  user_id: any = undefined;
  usercredentials_id: any = undefined;

  ks: string = 'grey';
  lf: any = 'grey';
  ih: any = 'grey';
  li = [1, 2, 3, 4];
  ec = [1, 2];
  lfa = [1, 2];
  find = true;

  keySkills = [1, 2, 3];
  Find: any = false;
  staticvalueks = ['EX:JavaScript'];
  achievementsfield: any = '';
  emailsignin: string | null = null;
  apiKeysignin: string | null = null;
  modesignin: string | null = null;
  selectedNumbers: any[] = [
    { skillrange: 0, skillname: '' },
    { skillrange: 0, skillname: '' },
    { skillrange: 0, skillname: '' }
  ];

  static: any = [
    ['Ex:Github', 'Ex: https://github.com/octocat'],
    ['Ex:Stackoverflow', 'Ex: https://stackoverflow.com/users/4/joel-spolsky'],
    ['Ex:Linked in', 'Ex: https://www.linkedin.com/in/reidhoffman'],
  ];

  staticlanguage: any = ['EX:English', 'EX:Hindi'];
  linksarray: any = [undefined];
  wxarray: any = [0, 1];

  dataArray: any[] = [
    { from: '', to: '', company: '', location: '', designation: '', something: '' },
    { from: '', to: '', company: '', location: '', designation: '', something: '' }
  ];

  lfarray: any[] = [
    { linkname: '', link: '' },
    { linkname: '', link: '' },
    { linkname: '', link: '' },
    { linkname: '', link: '' }
  ];

  eacarray: any[] = [
    { graduationyear: '', school: '', degree: '', grade: '' },
    { graduationyear: '', school: '', degree: '', grade: '' }
  ];

  languagefluencyarr: any[] = [
    { language: '', can_speak: '', can_read: '', can_write: '' },
    { language: '', can_speak: '', can_read: '', can_write: '' }
  ];

  constructor(
    private sidebarService: SidebarService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    window.onload = () => {
      this.hello();
    };
  }

  ngDoCheck(): void {
    const senddata: any = {
      aboutyourself: this.aboutyourself,
      achievements: this.achievementsfield,
      education: this.normalizeArray(this.eacarray),
      email: this.email,
      fullname: this.fullname,
      interests: this.interestshobbies,
      languageFluency: this.normalizeArray(this.languagefluencyarr),
      mobileno: this.mobileno,
      presentloc: this.presentloc,
      selectedNumbers: this.normalizeArray(this.selectedNumbers),
      skills: this.normalizeArray(this.dataArray),
      workExperience: this.normalizeArray(this.lfarray),
      urlid: this.urlid,
      user_id: this.user_id,
      usercredentials_id: this.usercredentials_id,
    };
     console.log(this.changed)
     console.log(this.resumeData1.skills)
     console.log(senddata)

    if (Object.entries(this.resumeData1).length !== 0) {
      const normalizedSaved = {
        ...this.resumeData1,
        education: this.normalizeArray(this.resumeData1.education),
        languageFluency: this.normalizeArray(this.resumeData1.languageFluency),
        selectedNumbers: this.normalizeArray(this.resumeData1.selectedNumbers),
        skills: this.normalizeArray(this.resumeData1.skills),
        workExperience: this.normalizeArray(this.resumeData1.workExperience),
      };

      this.issame = this.deepCompareResumes(senddata, normalizedSaved);

      
      
      for (const key of Object.keys(this.resumeData1)) {
        if (!isEqual(this.resumeData1[key], senddata[key])) {
          this.changed[key] = senddata[key];
        }
      }
      // console.log(this.changed);
    }
  }

  private normalizeArray(arr: any[]): any[] {
    return arr
      .filter((item) => !this.isEmptyObject(item))
      .map((item) => {
        if (typeof item === 'object' && item !== null) {
          return Object.fromEntries(
            Object.entries(item)
              .filter(([_, v]) => v != null && v !== '')
              .map(([k, v]) => [k, v])
          );
        }
        return item;
      });
  }

  private isEmptyObject(obj: any): boolean {
    if (typeof obj !== 'object' || obj === null) return false;
    return Object.values(obj).every(
      (val) => val === null || val === undefined || val === '' || val === 0
    );
  }

  private deepCompareResumes(current: any, saved: any): boolean {
    const simpleProps = [
      'fullname', 'email', 'mobileno', 'presentloc', 'aboutyourself',
      'achievements', 'interests', 'urlid', 'user_id', 'usercredentials_id'
    ];

    for (const prop of simpleProps) {
      if (current[prop] !== saved[prop]) {
        return false;
      }
    }

    if (!this.compareArrays(current.selectedNumbers, saved.selectedNumbers)) return false;
    if (!this.compareArrays(current.education, saved.education)) return false;
    if (!this.compareArrays(current.workExperience, saved.workExperience)) return false;
    if (!this.compareArrays(current.languageFluency, saved.languageFluency)) return false;
    if (!this.compareArrays(current.skills, saved.skills)) return false;

    return true;
  }

  private compareArrays(arr1: any[], arr2: any[]): boolean {
    if (arr1.length !== arr2.length) return false;

    for (let i = 0; i < arr1.length; i++) {
      const item1 = arr1[i];
      const item2 = arr2[i];

      if (typeof item1 !== typeof item2) return false;

      if (typeof item1 === 'object' && item1 !== null) {
        const keys1 = Object.keys(item1).sort();
        const keys2 = Object.keys(item2).sort();

        if (!_.isEqual(keys1, keys2)) return false;

        for (const key of keys1) {
          if (item1[key] !== item2[key]) {
            return false;
          }
        }
      } else if (item1 !== item2) {
        return false;
      }
    }

    return true;
  }

  ngAfterViewInit(): void {
    this.buttons = false;
    this.id = this.route.snapshot.paramMap.get('id');

    this.route.queryParamMap.subscribe((params) => {
      this.emailsignin = params.get('email');
      this.apiKeysignin = params.get('apiKey');
      this.modesignin = params.get('mode');

      console.log('Email:', this.emailsignin);
      console.log('API Key:', this.apiKeysignin);
      console.log('Mode:', this.modesignin);
    });

    if (this.id && !this.emailsignin && !this.apiKeysignin && !this.modesignin) {
      this.sidebarService.email$.subscribe((data) => {
        if (data == null) this.buttons = false;
        else {
          this.rightbuttons = true;
          this.loginstatus = true;
        }
      });
    }
    
    this.sidebarService.resumedata$.subscribe((data) => {
      if (data) {
        this.previewopen = true;
        this.original = data
        this.setResumeData(data);
        console.log(data);
      }
    });

    this.sidebarService.email$.subscribe((data) => {
      this.mail = data;
      if (data == null) {
        this.loginstatus = false;
      }
    });
  }

  hello() {
    if (this.buttons == false && this.id && !this.emailsignin && !this.apiKeysignin && !this.modesignin) {
      this.sidebarService.getdatabyid(this.id).then(() => {
        this.previewdatasend();
        this.rightbuttons = false;
        this.previewopen = false;
        return;
      });
    }

    if (this.modesignin == 'sign') {
      this.rightbuttons = true;
      this.previewopen = true;
      console.log(this.previewopen);
      
    

      if (this.emailsignin) {
        this.sidebarService.signinproc(this.emailsignin);
      }
    }

    if (this.modesignin == 'resetpass') {
      this.rightbuttons = true;
      this.previewopen = true;

      
      
            if (this.emailsignin) {
              this.sidebarService.resetpassword(this.emailsignin);
            }
        
          
      }
    
  }

  setResumeData(data: any) {
    const objlength = Object.keys(data).length;
    this.previewopen = true;
    
    if (objlength <= 0) {
      console.log(objlength);
      console.log(data.resumedetails);
      this.resumeData1.aboutyourself = this.aboutyourself;
      this.resumeData1.achievements = this.achievementsfield;
      this.resumeData1.education = JSON.parse(JSON.stringify(this.eacarray));
      this.resumeData1.email = this.email;
      this.resumeData1.fullname = this.fullname;
      this.resumeData1.interests = this.interestshobbies;
      this.resumeData1.languageFluency = JSON.parse(JSON.stringify(this.languagefluencyarr));
      this.resumeData1.mobileno = this.mobileno;
      this.resumeData1.presentloc = this.presentloc;
      this.resumeData1.selectedNumbers = JSON.parse(JSON.stringify(this.selectedNumbers));
      this.resumeData1.skills = JSON.parse(JSON.stringify(this.dataArray));
      this.resumeData1.workExperience = JSON.parse(JSON.stringify(this.lfarray));
      return;
    }

    console.log(this.resumeData1)
   

    this.resumeData1 = JSON.parse(JSON.stringify(data));

    if (this.resumeData1) {
      console.log(this.resumeData1)
      this.fullname = this.resumeData1.fullname;
      
      this.selectedNumbers = this.resumeData1.selectedNumbers && this.resumeData1.selectedNumbers.length > 0 
        ? JSON.parse(JSON.stringify(this.resumeData1.selectedNumbers))
        : this.selectedNumbers;
      this.selectNumber();
      
      this.dataArray = this.resumeData1.skills && this.resumeData1.skills.length > 0 
        ? JSON.parse(JSON.stringify(this.resumeData1.skills))
        : this.dataArray;
      this.updateit();
      
      this.email = this.resumeData1.email;
      this.mobileno = this.resumeData1.mobileno;
      this.presentloc = this.resumeData1.presentloc;
      this.aboutyourself = this.resumeData1.aboutyourself;
      this.achievementsfield = this.resumeData1.achievements;
      
      this.eacarray = this.resumeData1.education && this.resumeData1.education.length > 0 
        ? JSON.parse(JSON.stringify(this.resumeData1.education))
        : this.eacarray;
      this.eacf();
      
      this.lfarray = this.resumeData1.workExperience && this.resumeData1.workExperience.length > 0 
        ? JSON.parse(JSON.stringify(this.resumeData1.workExperience))
        : this.lfarray;
      this.linksfun()
      
      this.languagefluencyarr = this.resumeData1.languageFluency && this.resumeData1.languageFluency.length > 0 
        ? JSON.parse(JSON.stringify(this.resumeData1.languageFluency))
        : this.languagefluencyarr;
      this.interestshobbies = this.resumeData1.interests;
      this.urlid = this.resumeData1.urlid;
      this.user_id = this.resumeData1.user_id;
      this.usercredentials_id = this.resumeData1.usercredentials_id;
    }
  }

  changelink() {
    this.sidebarService
      .changeuserid(this.resumeData1.user_id)
      .then((data: any) => {
        this.router.navigate(['/mycv', data['token']]).then(() => {
          this.link = window.location.href;
          this.clickingfornewlink = true;
          this.showlinks = false;
        });
      });
  }

  copylink() {
    this.link = window.location.href;
    navigator.clipboard.writeText(this.link);
    this.showlinks = false;
  }

  maybe(): void {
    console.log(this.loginstatus);

    if (!this.loginstatus) {
      this.sidebarService.sendData(true);
      return;
    }

    const senddata = {
      fullname: this.fullname,
      email: this.email,
      mobileno: this.mobileno,
      presentloc: this.presentloc,
      aboutyourself: this.aboutyourself,
      skills: this.dataArray,
      selectedNumbers: this.selectedNumbers,
      achievements: this.achievementsfield,
      education: this.eacarray,
      workExperience: this.lfarray,
      languageFluency: this.languagefluencyarr,
      interests: this.interestshobbies,
      urlid: this.urlid,
      user_id: this.user_id,
      usercredentials_id: this.usercredentials_id,
    };

    

    this.resumeData1 = JSON.parse(JSON.stringify(senddata));
    if (!this.issame) {
      this.saveload = true;
      console.log(this.original.
usercredentials_id)
      console.log("sdahkjadhakj")
      this.sidebarService
        .updateResumeDetailsById(this.changed, this.original.usercredentials_id)
        .then(() => {
          this.dataArray=[]
          this.selectedNumbers = []
          this.eacarray = []
          this.lfarray = []
          this.saveload = false;
        })
        .then(() => {
          this.tick = true;
          setTimeout(() => {
            this.tick = false;
          }, 2000);
        }).then(()=>{
          
          this.sidebarService.getdatabyid(this.id)
        })
    }
  }

  sharelink() {
    if (!this.loginstatus) {
      this.sidebarService.sendData(true);
      return;
    }

    const id: any = this.route.snapshot.paramMap.get('id');
    this.showlinks = true;
    this.link = window.location.href;
  }

  linksfun() {
     if (this.lfarray.length < 4) {
      for (let i = this.dataArray.length; i < 3; i++) {
        this.lfarray.push({ linkname: '', link: '' });
       
      }
    }
    let check = this.lfarray.every(
      (item) => item.linkname.trim() !== '' && item.link.trim() !== ''
    );

    if (check) {
      this.lfarray.push({ linkname: '', link: '' });
    }
  }

  updateit() {
    if (this.dataArray.length < 2) {
      for (let i = this.dataArray.length; i < 2; i++) {
        this.dataArray.push({
          from: '',
          to: '',
          company: '',
          location: '',
          designation: '',
          something: '',
        });
      }
    }
    
    const check = Object.values(this.dataArray[0]).some((value) => Boolean(value));
    const check1 = Object.values(this.dataArray[this.dataArray.length - 1]).some((value) => Boolean(value));

    if (check && check1) {
      this.dataArray.push({
        from: '',
        to: '',
        company: '',
        location: '',
        designation: '',
        something: '',
      });
    }
  }

  eacf() {
    if (this.eacarray.length < 2) {
      for (let i = this.eacarray.length; i < 2; i++) {
        this.eacarray.push({
          graduationyear: '',
          school: '',
          degree: '',
          grade: '',
        });
      }
    }
    
    let check = this.eacarray.every(
      (item) =>
        (item.graduationyear || '').trim() !== '' &&
        (item.school || '').trim() !== '' &&
        (item.degree || '').trim() !== '' &&
        (item.grade || '').trim() !== ''
    );

    console.log(check);
    console.log(this.eacarray);

    if (check) {
      this.eacarray.push({
        graduationyear: '',
        school: '',
        degree: '',
        grade: '',
      });
    }
    console.log('works');
  }

  lffun() {
    if (this.languagefluencyarr.length < 2) {
      for (let i = this.languagefluencyarr.length; i < 2; i++) {
        this.languagefluencyarr.push({
          language: '',
          can_speak: '',
          can_read: '',
          can_write: '',
        });
      }
    }
    
    let check = this.languagefluencyarr.every(
      (item) => (item.language || '').trim() !== ''
    );
    
    this.languagefluencyarr.forEach((item) => {
      item.selected = !!(item.can_speak || item.can_read || item.can_write);
    });

    let check2 = this.languagefluencyarr.every((item) => item.selected == true);

    if (check && check2) {
      this.languagefluencyarr.push({
        language: '',
        can_speak: '',
        can_read: '',
        can_write: '',
      });
    }
  }

  selectNumber(rowIndex: any = -1, no: any = -1) {
    if (this.selectedNumbers.length < 3) {
      for (let i = this.selectedNumbers.length; i < 3; i++) {
        this.selectedNumbers.push({ skillrange: 0, skillname: '' });
      }
    }

   
   console.log(this.selectedNumbers)

    if (
      this.selectedNumbers[rowIndex] &&
      this.selectedNumbers[rowIndex]['skillrange'] == 1 &&
      no == 1
    ) {
      this.selectedNumbers[rowIndex]['skillrange'] = 0;
    } else if (this.selectedNumbers[rowIndex]) {
      this.selectedNumbers[rowIndex]['skillrange'] = no;
    }

    const check = this.selectedNumbers.every((obj) =>
      Object.values(obj).every(
        (value) => value !== null && value !== undefined && value !== ''
      )
    );

    if (check) this.selectedNumbers.push({ skillrange: 0, skillname: '' });
  }

  workexp(args: any) {
    console.log(args);
    switch (args) {
      case 1:
        this.work = 'black';
        break;
      case 2:
        this.achievements1 = 'black';
        break;
      case 3:
        console.log('workd');
        this.links1 = 'black';
        break;
      case 4:
        console.log('eferg');
        this.eac = 'black';
        break;
      case 5:
        this.lf = 'black';
        break;
      case 6:
        this.ih = 'black';
        break;
      case 7:
        this.ks = 'black';
    }
  }

  previewdatasend() {
    this.previewopen = this.previewopen == false ? true : false;

    const filteredArray = this.dataArray.filter((obj) =>
      Object.values(obj).some(
        (value) => value !== null && value !== undefined && value !== ''
      )
    );

    const filteredArrayks = this.selectedNumbers.filter((obj) =>
      Object.values(obj).every(
        (value) =>
          value !== null && value !== undefined && value !== '' && value !== 0
      )
    );

    const filteredArraylinks = this.lfarray.filter((obj) =>
      Object.values(obj).every(
        (value) =>
          value !== null && value !== undefined && value !== '' && value !== 0
      )
    );

    const filteredArrayeac = this.eacarray.filter((obj) =>
      Object.values(obj).every(
        (value) =>
          value !== null && value !== undefined && value !== '' && value !== 0
      )
    );

    const filteredarraylanguage = this.languagefluencyarr.filter((item) => {
      if (!item || typeof item !== 'object') return false;
      
      const hasLanguage = item.language && typeof item.language === 'string' && item.language.trim() !== '';
      const isSelected = item.selected === true || 
                        item.can_speak || 
                        item.can_read || 
                        item.can_write;
      
      return hasLanguage && isSelected;
    });

    this.previewdata = [
      this.fullname,
      this.email,
      this.mobileno,
      this.presentloc,
      this.aboutyourself,
      filteredArray,
      filteredArrayks,
      this.achievementsfield,
      filteredArraylinks,
      filteredArrayeac,
      filteredarraylanguage,
      this.interestshobbies,
    ];
  }
}