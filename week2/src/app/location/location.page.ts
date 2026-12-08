import { Component, ChangeDetectorRef } from '@angular/core';
import * as L from 'leaflet';
import { interval, Subscription } from 'rxjs';
import { Food } from '../food';

@Component({
  selector: 'app-location',
  templateUrl: './location.page.html',
  styleUrls: ['./location.page.scss'],
  standalone: false,
})
export class LocationPage {
  lat: number = -7.3204;
  lon: number = 112.7676;
  lat2: number = -7.3204;
  lon2: number = 112.7676;

  map: any;
  markerLokasi: any;
  markerTeman: any;
  timerSubscription: Subscription | undefined;
  isInit = false;
  hasFirstFix = false;

  username = localStorage.getItem('app_username') ?? '';
  friendUsername = '';
  mode = 'simulasi';
  friendInfo = '';
  geoStatus = '';
  lastSent = 0;

  constructor(private foodservice: Food, private cdr: ChangeDetectorRef) { }

  ionViewDidEnter() {
    if (!this.isInit) {
      this.initializeMap();
      this.isInit = true;
      this.startTimer();
    }
    this.getCoordinates();
  }

  ionViewWillLeave() {
    this.timerSubscription?.unsubscribe();
    this.timerSubscription = undefined;
    if (this.map) {
      this.map.remove();
      this.map = undefined;
    }
    this.isInit = false;
    this.hasFirstFix = false;
  }

  getCoordinates(highAccuracy: boolean = true) {
    if (!navigator.geolocation) {
      this.geoStatus = 'Browser tidak mendukung Geolocation.';
      this.cdr.markForCheck();
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        this.lat = position.coords.latitude;
        this.lon = position.coords.longitude;
        this.geoStatus = '';

        if (this.markerLokasi) {
          this.markerLokasi.setLatLng([this.lat, this.lon]);
        }
        if (!this.hasFirstFix) {
          this.hasFirstFix = true;
          this.map?.setView([this.lat, this.lon], 15);
        }

        this.sendMyLocation();
        this.cdr.markForCheck();
      },
      (error) => {
        if (highAccuracy && error.code === error.TIMEOUT) {
          this.getCoordinates(false);
          return;
        }
        if (error.code === error.PERMISSION_DENIED) {
          this.geoStatus = 'Izin lokasi ditolak. Aktifkan izin Location di browser (ikon gembok di address bar) dan pastikan akses lewat localhost atau HTTPS.';
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          this.geoStatus = 'Lokasi tidak tersedia. Pastikan Location Services di Windows/HP aktif.';
        } else {
          this.geoStatus = 'Gagal mengambil lokasi (' + error.message + ').';
        }
        console.error('Error getting location', error);
        this.cdr.markForCheck();
      },
      { enableHighAccuracy: highAccuracy, timeout: 8000, maximumAge: 10000 }
    );
  }

  initializeMap() {
    this.map = L.map('map').setView([this.lat, this.lon], 13);

    const googleStreets = L.tileLayer(
      'https://{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}',
      { maxZoom: 20, subdomains: ['mt0', 'mt1', 'mt2', 'mt3'] }
    );
    googleStreets.addTo(this.map);

    var markerIcon = L.icon({
      iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
      iconSize: [25, 41],
      iconAnchor: [12, 41],
    });

    this.markerLokasi = L.marker([this.lat, this.lon], { icon: markerIcon });
    this.markerLokasi.addTo(this.map);

    this.markerTeman = L.marker([this.lat2, this.lon2], { icon: markerIcon });
    this.markerTeman.addTo(this.map);

    setTimeout(() => this.map?.invalidateSize(), 300);
  }

  startTimer() {
    this.timerSubscription = interval(1000).subscribe(() => {
      this.getCoordinates(false);
      this.loadFriend();
    });
  }

  loadFriend() {
    if (this.mode === 'simulasi') {
      this.foodservice.position_xy().subscribe((data: any) => {
        this.lat2 = Number(data.y);
        this.lon2 = Number(data.x);
        this.markerTeman?.setLatLng([this.lat2, this.lon2]);
        this.cdr.markForCheck();
      });
    } else if (this.friendUsername !== '') {
      this.foodservice.getLocation(this.friendUsername).subscribe((data: any) => {
        if (data.result === 'success') {
          this.lat2 = Number(data.lat);
          this.lon2 = Number(data.lon);
          this.markerTeman?.setLatLng([this.lat2, this.lon2]);
          this.friendInfo = 'Update terakhir: ' + data.updated_at;
        } else {
          this.friendInfo = data.message;
        }
        this.cdr.markForCheck();
      });
    }
  }

  sendMyLocation() {
    const now = Date.now();
    if (this.username === '' || now - this.lastSent < 5000) return;
    this.lastSent = now;
    this.foodservice.updateLocation(this.username, this.lat, this.lon).subscribe();
  }

  centerMe() {
    this.map?.flyTo([this.lat, this.lon], 15);
  }

  centerFriend() {
    this.map?.flyTo(this.markerTeman.getLatLng(), 15);
  }
}
