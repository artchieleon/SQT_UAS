import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Food } from '../food';
import { Dexieservice } from '../dexieservice';

@Component({
  selector: 'app-pasta',
  templateUrl: './pasta.page.html',
  styleUrls: ['./pasta.page.scss'],
  standalone: false,
})
export class PastaPage implements OnInit {
  pastas: any[] = [];
  hasil: any[] = [];
  kataCari = '';
  jenistampilan = 'accordion';

  constructor(private food: Food, private cdr: ChangeDetectorRef, private dex: Dexieservice) { }
  ionViewWillEnter() {
    this.food.pastaList().subscribe((data) => {
      this.pastas = data;
      this.cdr.markForCheck();
    })
  }
  ngOnInit() {
    this.food.pastaList().subscribe(
      (data) => {
        this.pastas = data;
        this.hasil = data;
        this.cdr.markForCheck();
      }
    );


  }
  cari() {
    this.hasil = [];
    for (let i = 0; i < this.pastas.length; i++) {
      let nama = this.pastas[i].name.toLowerCase();
      let kata = this.kataCari.toLowerCase();
      if (nama.indexOf(kata) != -1) {
        this.hasil.push(this.pastas[i]);
      }
    }
  }

  chunkArray(arr: any[], chunkSize: number): any[][] {
    const result = [];
    for (let i = 0; i < arr.length; i += chunkSize) {
      result.push(arr.slice(i, i + chunkSize));
    }
    return result;
  }
  addtocart(id: number, name: string, price: number, num: number) {
    this.dex.addItem(id, name, price, num).then(() => {
      alert('Item added successfully.');
    })
      .catch(error => {
        alert('Error adding item:' + error);
      });
  }

}