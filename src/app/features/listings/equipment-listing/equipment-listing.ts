import { Component, computed, inject, signal, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import {
  EquipmentListing,
  ListingFormData,
  ListingPhoto,
  MarketplaceApiService,
} from '../../../core/api/marketplace-api.service';
import { AuthFlowService } from '../../auth/auth-flow';
import { LanguageService } from '../../../shared/language';
import { MapCoordinates, MapPicker } from '../../../shared/map-picker/map-picker';
import { AddressAutocomplete } from '../../../shared/address-autocomplete/address-autocomplete';
import { TractorSubmitDirective } from '../../../shared/tractor-submit/tractor-submit.directive';
import { AddressSuggestion } from '../../../core/api/geocoding.service';

interface PendingPhoto {
  file: File;
  previewUrl: string;
}

const emptyListing = (): ListingFormData => ({
  equipmentType: '',
  equipmentName: '',
  brandModel: '',
  year: '',
  horsepower: '',
  description: '',
  availabilityNote: '',
  village: '',
  latitude: null,
  longitude: null,
  hourlyRate: 0,
  minimumHours: 1,
  withDriver: true,
  selfDrive: false,
  delivery: false,
  pickup: true,
});

type NumericField = 'hourlyRate' | 'minimumHours';

@Component({
  selector: 'app-equipment-listing',
  imports: [FormsModule, RouterLink, MapPicker, AddressAutocomplete, TractorSubmitDirective],
  templateUrl: './equipment-listing.html',
  styleUrl: './equipment-listing.scss',
})
export class EquipmentListingForm {
  @ViewChild(MapPicker) private readonly locationMap?: MapPicker;
  @ViewChild(AddressAutocomplete) private readonly addressAutocomplete?: AddressAutocomplete;

  protected readonly language = inject(LanguageService);
  protected readonly form = signal<ListingFormData>(emptyListing());
  protected readonly error = signal('');
  protected readonly editingId = signal('');
  protected readonly loadingDraft = signal(false);
  protected readonly isSaving = signal(false);
  protected readonly savingAction = signal<'draft' | 'pending_review' | null>(null);
  protected readonly existingPhotos = signal<ListingPhoto[]>([]);
  protected readonly pendingPhotos = signal<PendingPhoto[]>([]);
  protected readonly locationError = signal('');
  protected readonly canSubmit = computed(() => {
    const listing = this.form();
    return (
      listing.equipmentType.trim().length > 0 &&
      listing.equipmentName.trim().length > 0 &&
      listing.village.trim().length > 0 &&
      listing.latitude !== null &&
      listing.longitude !== null &&
      listing.hourlyRate > 0 &&
      listing.minimumHours > 0 &&
      this.existingPhotos().length + this.pendingPhotos().length > 0 &&
      (listing.withDriver || listing.selfDrive) &&
      (listing.delivery || listing.pickup)
    );
  });
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly authFlow = inject(AuthFlowService);
  private readonly api = inject(MarketplaceApiService);

  constructor() {
    const draftId = this.route.snapshot.queryParamMap.get('draft');
    if (draftId) {
      this.loadDraft(draftId);
      return;
    }

    this.form.update((listing) => ({ ...listing, village: this.authFlow.village() }));
    if (!this.authFlow.village()) {
      this.api.currentUser().subscribe({
        next: (user) => this.form.update((listing) => ({ ...listing, village: user.village ?? '' })),
        error: (error) => console.error('Unable to load the signed-in user profile.', error),
      });
    }
  }

  protected update<K extends keyof ListingFormData>(key: K, value: ListingFormData[K]): void {
    this.form.update((listing) => ({ ...listing, [key]: value }));
    this.error.set('');
  }

  protected updateNumber(key: NumericField, value: string): void {
    const numericValue = Number(value);
    this.update(key, Number.isFinite(numericValue) ? numericValue : 0);
  }

  protected setLocation(location: MapCoordinates): void {
    this.form.update((listing) => ({
      ...listing,
      latitude: location.latitude,
      longitude: location.longitude,
    }));
    this.locationError.set('');
  }

  protected addressChanged(): void {
    this.form.update((listing) => ({ ...listing, latitude: null, longitude: null }));
  }

  protected selectAddress(suggestion: AddressSuggestion): void {
    this.form.update((listing) => ({
      ...listing,
      village: suggestion.locality ?? listing.village,
      latitude: suggestion.latitude,
      longitude: suggestion.longitude,
    }));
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

  protected async addPhotos(event: Event): Promise<void> {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files ?? []);
    input.value = '';
    const availableSlots = 3 - this.existingPhotos().length - this.pendingPhotos().length;
    const acceptedTypes = ['image/jpeg', 'image/png', 'image/webp'];

    if (!files.length) return;
    if (files.length > availableSlots || files.some((file) => !acceptedTypes.includes(file.type))) {
      this.error.set(this.language.copy().photoError);
      return;
    }

    try {
      const prepared = await Promise.all(files.map((file) => this.preparePhoto(file)));
      this.pendingPhotos.update((photos) => [...photos, ...prepared]);
      this.error.set('');
    } catch (error) {
      console.error('Unable to prepare equipment photo for upload.', error);
      this.error.set(this.language.copy().photoError);
    }
  }

  protected removePendingPhoto(index: number): void {
    this.pendingPhotos.update((photos) => photos.filter((_, photoIndex) => photoIndex !== index));
  }

  protected removeExistingPhoto(photoId: string): void {
    const listingId = this.editingId();
    if (!listingId) return;
    this.api.deleteEquipmentPhoto(listingId, photoId).subscribe({
      next: () =>
        this.existingPhotos.update((photos) => photos.filter((photo) => photo.id !== photoId)),
      error: (error) => {
        console.error('Unable to remove equipment photo.', error);
        this.error.set(this.language.copy().listingSaveError);
      },
    });
  }

  protected saveDraft(): void {
    void this.save('draft');
  }

  protected sendForReview(): void {
    if (!this.canSubmit()) {
      this.error.set(this.language.copy().listingValidationError);
      return;
    }
    void this.save('pending_review');
  }

  private loadDraft(id: string): void {
    this.loadingDraft.set(true);
    this.api.getEquipmentListing(id).subscribe({
      next: (listing) => {
        if (listing.status !== 'draft' && listing.status !== 'changes_requested') {
          this.error.set(this.language.copy().draftNotFound);
        } else {
          this.applyListing(listing);
        }
        this.loadingDraft.set(false);
      },
      error: (error) => {
        console.error('Unable to load equipment listing draft.', error);
        this.error.set(this.language.copy().draftNotFound);
        this.loadingDraft.set(false);
      },
    });
  }

  private applyListing(listing: EquipmentListing): void {
    this.form.set({
      equipmentType: listing.equipmentType,
      equipmentName: listing.equipmentName,
      brandModel: listing.brandModel,
      year: listing.year?.toString() ?? '',
      horsepower: listing.horsepower?.toString() ?? '',
      description: listing.description ?? '',
      availabilityNote: listing.availabilityNote ?? '',
      village: listing.village,
      latitude: listing.latitude,
      longitude: listing.longitude,
      hourlyRate: listing.hourlyRate,
      minimumHours: listing.minimumHours,
      withDriver: listing.withDriver,
      selfDrive: listing.selfDrive,
      delivery: listing.delivery,
      pickup: listing.pickup,
    });
    this.existingPhotos.set(listing.photos);
    this.editingId.set(listing.id);
  }

  private async save(status: 'draft' | 'pending_review'): Promise<void> {
    if (this.isSaving()) return;
    this.isSaving.set(true);
    this.savingAction.set(status);
    this.error.set('');
    try {
      const listing = this.normalizedForm();
      const saved = this.editingId()
        ? await firstValueFrom(
            this.api.updateEquipmentListing(
              this.editingId(),
              listing,
              this.pendingPhotos().map((photo) => photo.file),
            ),
          )
        : await firstValueFrom(
            this.api.createEquipmentListing(listing, this.pendingPhotos().map((photo) => photo.file)),
          );
      this.applyListing(saved);
      this.pendingPhotos.set([]);

      if (status === 'pending_review') {
        await firstValueFrom(this.api.submitEquipmentListing(saved.id));
      }
      await this.router.navigateByUrl('/dashboard');
    } catch (error) {
      console.error(`Unable to ${status === 'draft' ? 'save' : 'submit'} equipment listing.`, error);
      this.error.set(this.language.copy().listingSaveError);
    } finally {
      this.savingAction.set(null);
      this.isSaving.set(false);
    }
  }

  private normalizedForm(): ListingFormData {
    const listing = this.form();
    return {
      ...listing,
      equipmentType: listing.equipmentType.trim(),
      equipmentName: listing.equipmentName.trim(),
      brandModel: listing.brandModel.trim(),
      description: listing.description.trim(),
      availabilityNote: listing.availabilityNote.trim(),
      village: listing.village.trim(),
    };
  }

  private async preparePhoto(file: File): Promise<PendingPhoto> {
    const bitmap = await createImageBitmap(file);
    try {
      const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Canvas context is unavailable.');
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (result) => (result ? resolve(result) : reject(new Error('Photo compression failed.'))),
          'image/jpeg',
          0.72,
        );
      });
      if (blob.size > 500_000) throw new Error('Compressed photo is too large.');
      const photoName = `${file.name.replace(/\.[^.]+$/, '') || 'equipment-photo'}.jpg`;
      const compressedFile = new File([blob], photoName, { type: 'image/jpeg' });
      const previewUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () =>
          typeof reader.result === 'string'
            ? resolve(reader.result)
            : reject(new Error('Photo could not be read.'));
        reader.onerror = () => reject(reader.error ?? new Error('Photo could not be read.'));
        reader.readAsDataURL(blob);
      });
      return { file: compressedFile, previewUrl };
    } finally {
      bitmap.close();
    }
  }
}
