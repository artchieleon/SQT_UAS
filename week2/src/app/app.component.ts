import { ChangeDetectorRef, Component } from '@angular/core';
import { Food } from './food';
import { defineCustomElements } from '@ionic/pwa-elements/loader';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false,
})
export class AppComponent {
  username = ""
  password = ""
  fullname = ""

  constructor(private food: Food, private cdr: ChangeDetectorRef) {
    this.username = localStorage.getItem("app_username") ?? ''
    this.fullname = localStorage.getItem("app_fullname") ?? ''
    defineCustomElements(window);
  }

  login() {
    this.food.login(this.username, this.password).subscribe(
      (response: any) => {
        if (response.result === 'success') {
          alert("success")
          this.fullname = response.fullname
          localStorage.setItem("app_username", this.username)
          localStorage.setItem("app_fullname", this.fullname)
          this.cdr.markForCheck();
        }
        else {
          alert(response.message)
        }
      });
  }

  logout() {
    this.username = ""
    this.fullname = ""
    localStorage.removeItem("app_username")
    localStorage.removeItem("app_fullname")
  }
}
