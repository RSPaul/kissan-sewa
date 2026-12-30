import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import * as L from 'leaflet/dist/leaflet-src.esm.js';
import { EquipmentListing, MarketplaceApiService } from '../../../core/api/marketplace-api.service';
import { LanguageService } from '../../../shared/language';
import { DEFAULT_MARKETPLACE_CENTER } from '../../../shared/map-location';

interface ListingGroup {
  latitude: number;
  longitude: number;
  listings: EquipmentListing[];
}

@Component({
  selector: 'app-hire-equipment',
  imports: [RouterLink],
  templateUrl: './hire-equipment.html',
  styleUrl: './hire-equipment.scss',
})
export class HireEquipment implements AfterViewInit, OnDestroy, OnInit {
  @ViewChild('mapElement') private readonly mapElement?: ElementRef<HTMLDivElement>;

  protected readonly language = inject(LanguageService);
  protected readonly listings = signal<EquipmentListing[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal('');
  protected readonly selectedListingId = signal('');
  protected readonly listingsWithoutLocation = signal(0);
  private readonly api = inject(MarketplaceApiService);
  private map?: L.Map;
  private readonly markers = new Map<string, L.Marker>();

  ngOnInit(): void {
    this.loadListings();
  }

  ngAfterViewInit(): void {
    this.initializeMap();
  }

  ngOnDestroy(): void {
    this.map?.remove();
  }

  protected loadListings(): void {
    this.loading.set(true);
    this.error.set('');
    this.api.listMarketplaceEquipment().subscribe({
      next: (listings) => {
        this.listings.set(listings);
        this.listingsWithoutLocation.set(
          listings.filter((listing) => listing.latitude === null || listing.longitude === null).length,
        );
        this.loading.set(false);
        this.renderMarkers();
      },
      error: (error) => {
        console.error('Unable to load equipment available for hire.', error);
        this.error.set(this.language.copy().hireLoadError);
        this.loading.set(false);
      },
    });
  }

  protected hasLocation(listing: EquipmentListing): boolean {
    return listing.latitude !== null && listing.longitude !== null;
  }

  protected focusListing(listing: EquipmentListing): void {
    if (!this.hasLocation(listing)) return;
    this.selectedListingId.set(listing.id);
    const key = this.locationKey(listing.latitude!, listing.longitude!);
    const marker = this.markers.get(key);
    if (!marker || !this.map) return;
    this.map.setView(marker.getLatLng(), Math.max(this.map.getZoom(), 14), { animate: true });
    marker.openPopup();
  }

  private initializeMap(): void {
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
    this.renderMarkers();
  }

  private renderMarkers(): void {
    if (!this.map) return;
    for (const marker of this.markers.values()) marker.remove();
    this.markers.clear();

    const groups = new Map<string, ListingGroup>();
    for (const listing of this.listings()) {
      if (!this.hasLocation(listing)) continue;
      const key = this.locationKey(listing.latitude!, listing.longitude!);
      const group = groups.get(key) ?? {
        latitude: listing.latitude!,
        longitude: listing.longitude!,
        listings: [],
      };
      group.listings.push(listing);
      groups.set(key, group);
    }

    for (const [key, group] of groups) {
      const marker = L.marker([group.latitude, group.longitude], {
        icon: this.createMarkerIcon(group),
      }).addTo(this.map);
      marker.bindPopup(this.createPopup(group));
      marker.on('click', () => this.selectedListingId.set(group.listings[0]?.id ?? ''));
      this.markers.set(key, marker);
    }

    if (groups.size === 1) {
      this.map.setView([groups.values().next().value!.latitude, groups.values().next().value!.longitude], 14);
    } else if (groups.size > 1) {
      const bounds = L.latLngBounds(
        Array.from(groups.values(), (group) => [group.latitude, group.longitude] as L.LatLngTuple),
      );
      this.map.fitBounds(bounds, { padding: [24, 24], maxZoom: 14 });
    }
  }

  private createMarkerIcon(group: ListingGroup): L.DivIcon {
    const label = document.createElement('span');
    label.textContent =
      group.listings.length > 1
        ? String(group.listings.length)
        : `₹${group.listings[0]?.hourlyRate.toLocaleString('en-IN') ?? ''}`;
    return L.divIcon({
      className: group.listings.length > 1 ? 'ks-equipment-pin ks-equipment-group' : 'ks-equipment-pin',
      html: label,
      iconSize: [68, 34],
      iconAnchor: [34, 34],
    });
  }

  private createPopup(group: ListingGroup): HTMLElement {
    const popup = document.createElement('div');
    popup.className = 'ks-equipment-popup';
    for (const listing of group.listings) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'ks-equipment-popup-item';
      button.textContent = `${listing.equipmentName} · ₹${listing.hourlyRate.toLocaleString('en-IN')} / ${this.language.copy().hour}`;
      button.addEventListener('click', () => {
        this.selectedListingId.set(listing.id);
        document.getElementById(`hire-listing-${listing.id}`)?.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
        });
      });
      popup.append(button);
    }
    return popup;
  }

  private locationKey(latitude: number, longitude: number): string {
    return `${latitude.toFixed(5)},${longitude.toFixed(5)}`;
  }
}
