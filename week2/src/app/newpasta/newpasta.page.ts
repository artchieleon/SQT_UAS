import { Component, OnInit } from '@angular/core';
import { Food } from '../food';
import { Router } from '@angular/router';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';

@Component({
  selector: 'app-newpasta',
  templateUrl: './newpasta.page.html',
  styleUrls: ['./newpasta.page.scss'],
  standalone: false,
})
export class NewpastaPage implements OnInit {
  arr_price: number[] = []
  new_name: string = '';
  new_url: string = '';
  new_price: number = 0;
  new_desc: string = '';
  new_spicy: boolean = false;
  imgError: boolean = false;
  public alertButtons = ['OK']
  base64: any
  imageType: string = 'URL'

  constructor(private food: Food, private router: Router) { }

  generateNumberOptions(start: number, end: number, step: number): number[] {
    const options: number[] = [];
    for (let i = start; i <= end; i += step) {
      options.push(i);
    }
    return options;
  }

  async captureImage() {
    const image = await Camera.getPhoto({
      quality: 50,
      resultType: CameraResultType.Base64,
      source: CameraSource.Camera,
    });
    const base64Image = 'data:image/png;base64,' + image.base64String;
    this.base64 = base64Image;
    console.debug(this.base64);
  }

  submitpasta() {
    if (this.imageType == 'Camera') {
      if (!this.base64) {
        alert("Please capture an image first");
        return;
      }
      this.new_url = "https://ubaya.fun/hybrid/160424107/images/" + this.new_name + ".png";
      this.food.uploadImage(this.new_name, this.base64).subscribe({
        next: (response: any) => {
          if (response.result === 'success') {
            alert("photo uploaded");
          }
        },
        error: () => {
          alert("Failed to upload photo");
        }
      });
    }
    this.food.addPasta(this.new_name, this.new_url, this.new_desc, this.new_price, this.new_spicy).subscribe({
      next: (response: any) => {
        if (response.result === 'success') {
          alert("success");
        }
        else {
          alert(response.message);
        }
      },
      error: () => {
        alert("Failed to save pasta");
      }
    });
  }

  ngOnInit() {
    this.arr_price = this.generateNumberOptions(30000, 50000, 2000)
  }
}
