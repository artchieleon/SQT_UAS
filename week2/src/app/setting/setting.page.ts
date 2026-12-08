import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-setting',
  templateUrl: './setting.page.html',
  styleUrls: ['./setting.page.scss'],
  standalone: false,
})
export class SettingPage implements OnInit {
    photoUrl: string = '';
      password: string = '';
  isLengthValid: boolean = false;
  hasNumber: boolean = false;
  hasSpecialChar: boolean = false;
  checkPassword() {
    
    this.isLengthValid = this.password.length > 6;

    this.hasNumber = /[0-9]/.test(this.password);

    this.hasSpecialChar = /[!@#$%^&*]/.test(this.password);
  }
  constructor() { }

  ngOnInit() {
  }

}
