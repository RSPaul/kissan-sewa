import { AfterViewInit, Component, ElementRef, EventEmitter, Input, OnChanges, OnDestroy, Output, SimpleChanges, ViewChild } from '@angular/core';
import * as L from 'leaflet/dist/leaflet-src.esm.js';
import { DEFAULT_MARKETPLACE_CENTER } from '../map-location';

export interface MapCoordinates {
  latitude: number;
  longitude: number;
}

@Component({
  selector: 'app-map-picker',
  templateUrl: './map-picker.html',
  styleUrl: './map-picker.scss',
})
export class MapPicker implements AfterViewInit, OnChanges, OnDestroy {
  @Input() latitude: number | null = null;
  @Input() longitude: number | null = null;
  @Input() ariaLabel = 'Choose a map location';
  @Output() readonly locationChange = new EventEmitter<MapCoordinates>();
  @ViewChild('mapElement') private readonly mapElement?: ElementRef<HTMLDivElement>;

  private map?: L.Map;
  private marker?: L.Marker;

  ngAfterViewInit(): void {
    const element = this.mapElement?.nativeElement;
    if (!element) return;

    this.map = L.map(element, { zoomControl: true }).setView(
      [DEFAULT_MARKETPLACE_CENTER.latitude, DEFAULT_MARKETPLACE_CENTER.longitude],
      7,
    );
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(this.map);
    this.map.on('click', (event: L.LeafletMouseEvent) => {
      this.selectLocation(event.latlng.lat, event.latlng.lng);
    });
    this.updateMarker();
  }

  ngOnChanges(_changes: SimpleChanges): void {
    if (this.map) this.updateMarker();
  }

  ngOnDestroy(): void {
    this.map?.remove();
  }

  setLocation(latitude: number, longitude: number): void {
    this.selectLocation(latitude, longitude);
  }

  private updateMarker(): void {
    if (!this.map) return;
    if (this.latitude === null || this.longitude === null) {
      this.marker?.remove();
      this.marker = undefined;
      return;
    }
    const position: L.LatLngExpression = [this.latitude, this.longitude];
    if (!this.marker) {
      this.marker = L.marker(position, {
        draggable: true,
        icon: L.divIcon({
          className: 'ks-location-picker-pin',
          html: '<span></span>',
          iconSize: [28, 36],
          iconAnchor: [14, 33],
        }),
      }).addTo(this.map);
      this.marker.on('dragend', () => {
        const point = this.marker?.getLatLng();
        if (point) this.publishLocation(point.lat, point.lng);
      });
    } else {
      this.marker.setLatLng(position);
    }
    this.map.setView(position, Math.max(this.map.getZoom(), 15));
  }

  private selectLocation(latitude: number, longitude: number): void {
    if (!this.map) return;
    const position: L.LatLngExpression = [latitude, longitude];
    if (!this.marker) {
      this.latitude = latitude;
      this.longitude = longitude;
      this.updateMarker();
    } else {
      this.marker.setLatLng(position);
      this.map.panTo(position);
    }
    this.publishLocation(latitude, longitude);
  }

  private publishLocation(latitude: number, longitude: number): void {
    const coordinates = {
      latitude: Number(latitude.toFixed(7)),
      longitude: Number(longitude.toFixed(7)),
    };
    this.latitude = coordinates.latitude;
    this.longitude = coordinates.longitude;
    this.marker?.setLatLng([coordinates.latitude, coordinates.longitude]);
    this.locationChange.emit(coordinates);
  }
}
