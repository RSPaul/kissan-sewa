import { Component, inject, OnInit, signal, ViewChild } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import {
  EquipmentListing,
  MarketplaceApiService,
} from '../../../core/api/marketplace-api.service';
import { LanguageService } from '../../../shared/language';
import { MapCoordinates, MapPicker } from '../../../shared/map-picker/map-picker';
import { AddressAutocomplete } from '../../../shared/address-autocomplete/address-autocomplete';
import { AddressSuggestion } from '../../../core/api/geocoding.service';

@Component({
  selector: 'app-listing-location',
  imports: [RouterLink, MapPicker, AddressAutocomplete],
  templateUrl: './listing-location.html',
  styleUrl: './listing-location.scss',
})
export class ListingLocation implements OnInit {
  @ViewChild(MapPicker) private readonly locationMap?: MapPicker;
  @ViewChild(AddressAutocomplete) private readonly addressAutocomplete?: AddressAutocomplete;

  protected readonly language = inject(LanguageService);
  protected readonly listing = signal<EquipmentListing | null>(null);
  protected readonly latitude = signal<number | null>(null);
  protected readonly longitude = signal<number | null>(null);
  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly error = signal('');
  protected readonly locationError = signal('');
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly api = inject(MarketplaceApiService);

  ngOnInit(): void {
    const listingId = this.route.snapshot.paramMap.get('listingId');
    if (!listingId) {
      this.error.set(this.language.copy().listingLoadError);
      this.loading.set(false);
      return;
    }

    this.api.getEquipmentListing(listingId).subscribe({
      next: (listing) => {
        this.listing.set(listing);
        this.latitude.set(listing.latitude);
        this.longitude.set(listing.longitude);
        this.loading.set(false);
      },
      error: (error) => {
        console.error('Unable to load equipment location.', error);
        this.error.set(this.language.copy().listingLoadError);
        this.loading.set(false);
      },
    });
  }

  protected setLocation(location: MapCoordinates): void {
    this.latitude.set(location.latitude);
    this.longitude.set(location.longitude);
    this.locationError.set('');
  }

  protected addressChanged(): void {
    this.latitude.set(null);
    this.longitude.set(null);
  }

  protected selectAddress(suggestion: AddressSuggestion): void {
    this.latitude.set(suggestion.latitude);
    this.longitude.set(suggestion.longitude);
    this.locationError.set('');
  }

  protected useMyLocation(): void {
    if (!navigator.geolocation) {
      this.locationError.set(this.language.copy().locationUnavailable);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        this.addressAutocomplete?.clear();
        this.locationMap?.setLocation(position.coords.latitude, position.coords.longitude);
        this.locationError.set('');
      },
      (error) => {
        console.error('Unable to access the equipment location from the device.', error);
        this.locationError.set(this.language.copy().locationPermissionError);
      },
      { enableHighAccuracy: true, maximumAge: 30_000, timeout: 15_000 },
    );
  }

  protected async saveLocation(): Promise<void> {
    const listing = this.listing();
    const latitude = this.latitude();
    const longitude = this.longitude();
    if (!listing || latitude === null || longitude === null || this.saving()) {
      this.error.set(this.language.copy().locationRequired);
      return;
    }

    this.saving.set(true);
    this.error.set('');
    try {
      await firstValueFrom(
        this.api.updateEquipmentLocation(listing.id, { latitude, longitude }),
      );
      await this.router.navigateByUrl('/dashboard?view=listings');
    } catch (error) {
      console.error('Unable to save equipment map location.', error);
      this.error.set(this.language.copy().locationSaveError);
    } finally {
      this.saving.set(false);
    }
  }
}
