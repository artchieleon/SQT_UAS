import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class Food {
  jenistampilan = 'accordion';
  constructor(private http: HttpClient) { }
  pastaList(): Observable<any> {
    return this.http.get("https://ubaya.fun/hybrid/160424107/pastas.php");
  }
  pastaDetail(id: number): Observable<any> {
    return this.http.get("https://ubaya.fun/hybrid/160424107/pasta_detail.php?id=" + id);
  }


  pastas = [
    {
      name: 'SHRIMP SCAMPI',
      url: 'http://unos.com/wp-content/uploads/2025/07/Pasta_ShrimpScampi_8-20_300.jpg',
      description: 'Shrimp sautéed with garlic, diced tomatoes and basil in a white wine sauce on vermicelli with parmesan',
      price: 42000,
      spicy: false,
    },
    {
      name: 'CHICKEN SPINOCCOLI',
      url: 'http://unos.com/wp-content/uploads/2025/07/Pasta_ChickenSpinoccoli_8-20_300.jpg',
      description: 'Our housemade chicken roulade filled with mozzarella, feta, broccoli, spinach, tomatoes, garlic and basil, on top of penne tossed with sautéed pesto, alfredo and our chunky vine-ripened tomato sauce.',
      price: 35000,
      spicy: false,
    },
    {
      name: 'CHICKEN & BROCCOLI ALFREDO',
      url: 'http://unos.com/wp-content/uploads/2025/07/CHICKEN_BROCCOLI_ALFREDO-min-1024x683.png',
      description: 'Cavatappi, chicken and broccoli tossed in alfredo sauce topped with parmesan cheese.',
      price: 38000,
      spicy: false,
    },
    {
      name: 'DEEP DISH MAC & CHEESE',
      url: 'http://unos.com/wp-content/uploads/2025/07/Pasta_MacCheese_8-20_300.jpg',
      description: 'Ooey, gooey, cheesy goodness penne with aged cheddar and parmesan baked in a deep dish pan.',
      price: 42000,
      spicy: false,
    },
    {
      name: 'RATTLESNAKE PASTA',
      url: 'http://unos.com/wp-content/uploads/2025/07/Pasta_Rattlesnake_8-20_300.jpg',
      description: 'Sautéed chicken and spicy alfredo tossed with penne pasta and topped with cheddar and slices of jalapeño. It may just bite back.',
      price: 36000,
      spicy: true,
    },
  ];
  // addPasta(p_name: string, p_url: string, p_description: string, p_price: number, p_spicy: boolean) {
  //   this.pastas.push({
  //     name: p_name,
  //     url: p_url,
  //     description: p_description,
  //     price: p_price,
  //     spicy: p_spicy
  //   });
  // }
  addPasta(p_name: string, p_url: string, p_description: string, p_price: number, p_spicy: boolean) {
    //this.pastas.push({name:p_name,url:p_url,description:p_description,price:p_price})
    const headers = new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' });
    const body = new URLSearchParams();
    body.set('name', p_name);
    body.set('description', p_description);
    body.set('url', p_url);
    body.set('price', p_price.toString());
    body.set('spicy', p_spicy ? 'true' : 'false');
    const urlEncodedData = body.toString();
    return this.http.post(
      "https://ubaya.fun/hybrid/160424107/new_pasta.php", urlEncodedData, { headers });
  }

  updatePasta(p_id: number, p_name: string, p_url: string, p_description: string, p_price: number) {
    const headers = new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' });
    const body = new URLSearchParams();
    body.set('id', p_id.toString());
    body.set('name', p_name);
    body.set('description', p_description);
    body.set('url', p_url);
    body.set('price', p_price.toString());
    const urlEncodedData = body.toString();
    return this.http.post(
      "https://ubaya.fun/hybrid/160424107/update_pasta.php", urlEncodedData, { headers });
  }
  deletePasta(p_id: number) {
    const headers = new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' });
    const body = new URLSearchParams();
    body.set('id', p_id.toString()); const urlEncodedData = body.toString();

    return this.http.post("https://ubaya.fun/hybrid/160424107/delete_pasta.php", urlEncodedData, { headers });
  }

  addInstruction(p_pasta_id: number, p_step_number: number, p_instruction: string) {
    const headers = new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' });
    const body = new URLSearchParams();
    body.set('pasta_id', p_pasta_id.toString());
    body.set('step', p_step_number.toString());
    body.set('instruction', p_instruction);
    const urlEncodedData = body.toString();
    return this.http.post(
      "https://ubaya.fun/hybrid/160424107/new_instruction.php", urlEncodedData, { headers });
  }

  // [TIDAK ADA DI PPT] - fungsi login dibuat sesuai spesifikasi instruksi
  login(username: string, password: string) {
    const headers = new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' });
    const body = new URLSearchParams();
    body.set('username', username);
    body.set('password', password);
    const urlEncodedData = body.toString();
    return this.http.post("https://ubaya.fun/hybrid/160424107/login.php", urlEncodedData, { headers });
  }

  uploadImage(p_name: string, p_base64: string) {
    const headers = new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' });
    const body = new URLSearchParams();
    body.set('name', p_name.toString());
    body.set('base64', p_base64.toString());
    const urlEncodedData = body.toString();
    return this.http.post("https://ubaya.fun/hybrid/160424107/upload_image.php", urlEncodedData, { headers });
  }

  position_xy(): Observable<any> {
    return this.http.get("https://ubaya.fun/posisi_xy.php");
  }

  updateLocation(p_username: string, p_lat: number, p_lon: number) {
    const headers = new HttpHeaders({ 'Content-Type': 'application/x-www-form-urlencoded' });
    const body = new URLSearchParams();
    body.set('username', p_username);
    body.set('lat', p_lat.toString());
    body.set('lon', p_lon.toString());
    return this.http.post("https://ubaya.fun/hybrid/160424107/update_location.php", body.toString(), { headers });
  }

  getLocation(p_username: string): Observable<any> {
    return this.http.get("https://ubaya.fun/hybrid/160424107/get_location.php?username=" + encodeURIComponent(p_username));
  }

}
