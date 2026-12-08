import { Component, OnInit } from '@angular/core';

interface Product {
  productName: string,
  productDate: Date,
  productPrice: number,
  quantity: number,
  productTotalPrice: number,
}

@Component({
  selector: 'app-list',
  templateUrl: './list.page.html',
  styleUrls: ['./list.page.scss'],
  standalone: false,
})
export class ListPage implements OnInit {
  currentDate = new Date();
  is5daysago = false
  is5daysafter = false
  isMax = false
  isMin = true
  numberclicked = 0
  numberclicked_tom = 0
  couponCode: string = "0000"
  strValid: string = "Invalid"
  discount: number = 0
  appliedCoupons: Set<string> = new Set();


  isVisible: boolean = false;

  books = [
    {
      title: 'To Kill a Mockingbird',
      author: 'Harper Lee',
      publishedDate: new Date('1960-07-11'),
      price: 7.99,
      discount: 10 
    },
    {
      title: 'The Great Gatsby',
      author: 'F. Scott Fitzgerald',
      publishedDate: new Date('1925-04-10'),
      price: 10.99,
      discount: 5 
    },
    {
      title: 'Pride and Prejudice',
      author: 'Jane Austen',
      publishedDate: new Date('1813-01-28'),
      price: 12.75,
      discount: 15 
    }
  ]

  today_ind(): string {
    const bulan = ["January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"];
    const hari = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const dayIndex = this.currentDate.getDay();
    const d = this.currentDate.getDate();
    const m = this.currentDate.getMonth();
    const y = this.currentDate.getFullYear();
    return hari[dayIndex] + ', ' + d + ' ' + bulan[m] + ' ' + y;
  }

  goYesterday() {
    this.currentDate.setDate(this.currentDate.getDate() - 1);
    this.numberclicked++
    if (this.numberclicked == 5) this.is5daysago = true
  }
  goTomorrow() {
    this.currentDate.setDate(this.currentDate.getDate() + 1);
    this.numberclicked_tom++
    if (this.numberclicked_tom == 5) this.is5daysafter = true
  }
  goToday() {
    this.is5daysago = false
    this.is5daysafter = false
    this.numberclicked = 0
    this.numberclicked_tom = 0
    this.currentDate = new Date();
  }

  product: Product = {
    productName: 'Iphone 14',
    productDate: new Date(),
    productPrice: 14000000,
    quantity: 0,
    productTotalPrice: 14000000
  }

  tambahQuantity() {
    this.product.quantity += 1;
    this.product.productTotalPrice = this.product.productPrice * this.product.quantity;
    if (this.product.quantity >= 10) {
      this.isMax = true
    } else {
      this.isMax = false
      this.isMin = false
    }
  }

  kurangiQuantity() {
    if (this.product.quantity == 0) {
      this.isMin = true
    } else {
      this.isMin = false
      this.isMax = false
    }
    if (this.product.quantity > 0) {
      this.product.quantity -= 1;
      this.product.productTotalPrice = this.product.productPrice * this.product.quantity;
    }
  }

  resetCoupon() {
    this.discount = 0;
    this.appliedCoupons.clear();
    this.couponCode = '';
    this.strValid = 'invalid';
  }

  checkValid() {
    if (this.couponCode === '1234') {
      this.strValid = 'valid';
      this.discount = 5;
      this.textColor = 'green';
    } else if (this.couponCode === '6789') {
      this.strValid = 'valid';
      this.discount = 10;
      this.textColor = 'green';
    } else {
      this.strValid = 'invalid';
      this.discount = 0;
      this.textColor = 'red';
    }
  }

  
  getDiscountedPrice(book: any): number {
    return book.price * (1 - book.discount / 100);
  }

  
  getFinalPrice(book: any): number {
    const afterItemDiscount = book.price * (1 - book.discount / 100);
    return afterItemDiscount * (1 - this.discount / 100);
  }

  textColor: string = 'red';

  constructor() { }

  ngOnInit() {
  }
}