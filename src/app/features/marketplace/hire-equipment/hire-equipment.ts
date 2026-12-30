import {
  AfterViewInit,
  Component,
  computed,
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

interface Coordinates {
  latitude: number;
  longitude: number;
}

function hasCoordinates(
  listing: EquipmentListing,
): listing is EquipmentListing & { latitude: number; longitude: number } {
  return listing.latitude !== null && listing.longitude !== null;
}

function distanceInKilometers(from: Coordinates, to: Coordinates): number {
  const radians = Math.PI / 180;
  const latitudeDelta = (to.latitude - from.latitude) * radians;
  const longitudeDelta = (to.longitude - from.longitude) * radians;
  const fromLatitude = from.latitude * radians;
  const toLatitude = to.latitude * radians;
  const haversine =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(fromLatitude) * Math.cos(toLatitude) * Math.sin(longitudeDelta / 2) ** 2;
  const boundedHaversine = Math.min(1, haversine);
  return 6371 * 2 * Math.atan2(Math.sqrt(boundedHaversine), Math.sqrt(1 - boundedHaversine));
}

export function filterEquipmentListings(
  listings: EquipmentListing[],
  searchTerm: string,
  center: Coordinates | null,
  radiusKm: number | null,
): EquipmentListing[] {
  const query = searchTerm.trim().toLocaleLowerCase();
  const matchesSearch = listings.filter((listing) => {
    if (!query) return true;
    return [listing.equipmentName, listing.equipmentType, listing.brandModel, listing.village].some(
      (value) => value.toLocaleLowerCase().includes(query),
    );
  });

  if (!center) return matchesSearch;

  const withDistances = matchesSearch.map((listing) => ({
    listing,
    distance: hasCoordinates(listing) ? distanceInKilometers(center, listing) : null,
  }));
  if (radiusKm !== null) {
    return withDistances
      .filter(
        (entry): entry is { listing: EquipmentListing; distance: number } =>
          entry.distance !== null && entry.distance <= radiusKm,
      )
      .sort((left, right) => left.distance - right.distance)
      .map((entry) => entry.listing);
  }

  return withDistances
    .sort((left, right) => {
      if (left.distance === null) return right.distance === null ? 0 : 1;
      if (right.distance === null) return -1;
      return left.distance - right.distance;
    })
    .map((entry) => entry.listing);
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
  protected readonly searchTerm = signal('');
  protected readonly radiusKm = signal<number | null>(20);
  protected readonly locationStatus = signal<'locating' | 'available' | 'unavailable'>('locating');
  protected readonly userLocation = signal<Coordinates | null>(null);
  protected readonly filteredListings = computed(() => {
    if (this.locationStatus() === 'locating') return [];
    return filterEquipmentListings(
      this.listings(),
      this.searchTerm(),
      this.userLocation(),
      this.radiusKm(),
    );
  });
  protected readonly radiusOptions = [20, 50, 100, 250];
  private readonly api = inject(MarketplaceApiService);
  private map?: L.Map;
  private readonly markers = new Map<string, L.Marker>();
  private userMarker?: L.CircleMarker;
  private radiusCircle?: L.Circle;
  private locationFallbackTimer?: ReturnType<typeof setTimeout>;
  private locationRequestId = 0;

  ngOnInit(): void {
    this.loadListings();
    this.requestLocation();
  }

  ngAfterViewInit(): void {
    this.initializeMap();
  }

  ngOnDestroy(): void {
    this.locationRequestId++;
    this.clearLocationFallbackTimer();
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

  protected updateSearchTerm(event: Event): void {
    this.searchTerm.set((event.target as HTMLInputElement).value);
    this.renderMarkers(false);
  }

  protected changeRadius(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.radiusKm.set(value === 'any' ? null : Number(value));
    this.renderMarkers();
  }

  protected requestLocation(): void {
    const requestId = ++this.locationRequestId;
    if (!navigator.geolocation) {
      this.locationStatus.set('unavailable');
      this.renderMarkers();
      return;
    }

    this.clearLocationFallbackTimer();
    this.locationStatus.set('locating');
    this.userLocation.set(null);
    this.locationFallbackTimer = setTimeout(() => {
      this.locationFallbackTimer = undefined;
      if (requestId !== this.locationRequestId || this.locationStatus() !== 'locating') return;
      this.locationStatus.set('unavailable');
      this.renderMarkers();
    }, 12_000);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (requestId !== this.locationRequestId) return;
        this.clearLocationFallbackTimer();
        this.userLocation.set({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
        this.locationStatus.set('available');
        this.renderMarkers();
      },
      () => {
        if (requestId !== this.locationRequestId) return;
        this.clearLocationFallbackTimer();
        this.locationStatus.set('unavailable');
        this.renderMarkers();
      },
      { enableHighAccuracy: false, maximumAge: 60_000, timeout: 10_000 },
    );
  }

  private clearLocationFallbackTimer(): void {
    if (this.locationFallbackTimer === undefined) return;
    clearTimeout(this.locationFallbackTimer);
    this.locationFallbackTimer = undefined;
  }

  protected hasLocation(listing: EquipmentListing): boolean {
    return hasCoordinates(listing);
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

  private renderMarkers(fitToResults = true): void {
    if (!this.map) return;
    for (const marker of this.markers.values()) marker.remove();
    this.markers.clear();
    this.userMarker?.remove();
    this.radiusCircle?.remove();
    this.userMarker = undefined;
    this.radiusCircle = undefined;

    const groups = new Map<string, ListingGroup>();
    for (const listing of this.filteredListings()) {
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

    const center = this.userLocation();
    if (center) {
      const radius = this.radiusKm();
      if (radius !== null) {
        this.radiusCircle = L.circle([center.latitude, center.longitude], {
          radius: radius * 1000,
          color: '#287d50',
          weight: 1.5,
          fillColor: '#287d50',
          fillOpacity: 0.08,
          interactive: false,
        }).addTo(this.map);
      }
      this.userMarker = L.circleMarker([center.latitude, center.longitude], {
        radius: 8,
        color: '#ffffff',
        weight: 3,
        fillColor: '#2563eb',
        fillOpacity: 1,
      })
        .addTo(this.map)
        .bindTooltip(this.language.copy().hireYouAreHere);

      if (!fitToResults) return;
      if (groups.size === 0 && !this.radiusCircle) {
        this.map.setView([center.latitude, center.longitude], 12);
        return;
      }
      const bounds = L.latLngBounds([[center.latitude, center.longitude] as L.LatLngTuple]);
      for (const group of groups.values()) bounds.extend([group.latitude, group.longitude]);
      if (this.radiusCircle) bounds.extend(this.radiusCircle.getBounds());
      this.map.fitBounds(bounds, { padding: [24, 24], maxZoom: 14 });
      return;
    }

    if (!fitToResults) return;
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
