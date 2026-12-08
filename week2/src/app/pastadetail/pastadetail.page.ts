import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Food } from '../food';

@Component({
  selector: 'app-pastadetail',
  templateUrl: './pastadetail.page.html',
  styleUrls: ['./pastadetail.page.scss'],
  standalone: false,
})
export class PastadetailPage implements OnInit {
  pasta: any = {};
  id: number = 0;
  new_step: any = '';
  new_instruction: string = '';

  constructor(private route: ActivatedRoute, private foodservice: Food, private cdr: ChangeDetectorRef, private router: Router) {}

  loadPastaDetail() {
    this.foodservice.pastaDetail(this.id).subscribe(
      (data: any) => {
        this.pasta = data;
        this.cdr.markForCheck();
      }
    );
  }

  deletepasta(id: any) {
    this.foodservice.deletePasta(id).subscribe((response: any) => {
      if (response.result === 'success') {
        alert("success");
        this.foodservice.jenistampilan = 'accordion';
        this.router.navigate(['/pasta']);
      } else {
        alert(response.message);
      }
    });
  }

  submitInstruction() {
    if (this.new_step === '' || this.new_step === null || this.new_instruction === '') {
      alert("Step No dan Instruction harus diisi");
      return;
    }
    this.foodservice.addInstruction(this.id, Number(this.new_step), this.new_instruction).subscribe(
      (response: any) => {
        if (response.result === 'success') {
          alert("Instruction added!");
          this.new_step = '';
          this.new_instruction = '';
          this.loadPastaDetail();
        } else {
          alert(response.message);
        }
      },
      (error: any) => {
        alert("Gagal menghubungi server: " + error.status + " " + error.statusText);
      }
    );
  }

  ngOnInit() {
    this.route.params.subscribe(params => {
      this.id = params['index'];
      this.loadPastaDetail();
    });
  }
}