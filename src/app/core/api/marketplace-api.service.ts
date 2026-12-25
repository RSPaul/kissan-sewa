import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

export interface ApiUser {
  id: string;
  phoneNumber: string;
  accountStatus: 'active' | 'suspended' | 'closed';
  fullName: string | null;
  village: string | null;
  preferredLanguage: 'pa' | 'hi' | 'en';
}

export interface ListingFormData {
  equipmentType: string;
  equipmentName: string;
  brandModel: string;
  year: string;
  horsepower: string;
  description: string;
  availabilityNote: string;
  village: string;
  hourlyRate: number;
  minimumHours: number;
  withDriver: boolean;
  selfDrive: boolean;
  delivery: boolean;
  pickup: boolean;
}

export interface ListingPhoto {
  id: string;
  url: string;
  contentType: string;
  fileSizeBytes: number;
  sortOrder: number;
}

export type ListingStatus =
  | 'draft'
  | 'pending_review'
  | 'verified'
  | 'rejected'
  | 'changes_requested'
  | 'deactivated';

export interface EquipmentListing extends Omit<ListingFormData, 'year' | 'horsepower'> {
  id: string;
  year: number | null;
  horsepower: number | null;
  status: ListingStatus;
  reviewReason: string | null;
  updatedAt: string;
  photos: ListingPhoto[];
}

interface ApiEnvelope<T> {
  data: T;
}

@Injectable({ providedIn: 'root' })
export class MarketplaceApiService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = '/api/v1';

  demoSession(phoneNumber: string): Observable<ApiUser> {
    return this.http
      .post<ApiEnvelope<{ user: ApiUser }>>(`${this.apiUrl}/auth/demo-session`, { phoneNumber })
      .pipe(map((response) => response.data.user));
  }

  currentUser(): Observable<ApiUser> {
    return this.http
      .get<ApiEnvelope<{ user: ApiUser }>>(`${this.apiUrl}/auth/me`)
      .pipe(map((response) => response.data.user));
  }

  updateProfile(profile: {
    fullName: string;
    village: string;
    preferredLanguage: 'pa' | 'hi' | 'en';
  }): Observable<ApiUser> {
    return this.http
      .patch<ApiEnvelope<{ user: ApiUser }>>(`${this.apiUrl}/auth/me`, profile)
      .pipe(map((response) => response.data.user));
  }

  logout(): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/auth/logout`, {});
  }

  listMyEquipment(): Observable<EquipmentListing[]> {
    return this.http
      .get<ApiEnvelope<{ listings: EquipmentListing[] }>>(`${this.apiUrl}/listings/mine`)
      .pipe(map((response) => response.data.listings));
  }

  getEquipmentListing(id: string): Observable<EquipmentListing> {
    return this.http
      .get<ApiEnvelope<{ listing: EquipmentListing }>>(`${this.apiUrl}/listings/${encodeURIComponent(id)}`)
      .pipe(map((response) => response.data.listing));
  }

  createEquipmentListing(
    listing: ListingFormData,
    photos: File[],
  ): Observable<EquipmentListing> {
    return this.http
      .post<ApiEnvelope<{ listing: EquipmentListing }>>(
        `${this.apiUrl}/listings`,
        this.toFormData(listing, photos),
      )
      .pipe(map((response) => response.data.listing));
  }

  updateEquipmentListing(
    id: string,
    listing: ListingFormData,
    photos: File[],
  ): Observable<EquipmentListing> {
    return this.http
      .patch<ApiEnvelope<{ listing: EquipmentListing }>>(
        `${this.apiUrl}/listings/${encodeURIComponent(id)}`,
        this.toFormData(listing, photos),
      )
      .pipe(map((response) => response.data.listing));
  }

  submitEquipmentListing(id: string): Observable<EquipmentListing> {
    return this.http
      .post<ApiEnvelope<{ listing: EquipmentListing }>>(
        `${this.apiUrl}/listings/${encodeURIComponent(id)}/submit`,
        {},
      )
      .pipe(map((response) => response.data.listing));
  }

  deleteEquipmentListing(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/listings/${encodeURIComponent(id)}`);
  }

  deleteEquipmentPhoto(listingId: string, photoId: string): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/listings/${encodeURIComponent(listingId)}/photos/${encodeURIComponent(photoId)}`,
    );
  }

  private toFormData(listing: ListingFormData, photos: File[]): FormData {
    const formData = new FormData();
    formData.append('equipmentType', listing.equipmentType);
    formData.append('equipmentName', listing.equipmentName);
    formData.append('brandModel', listing.brandModel);
    formData.append('year', listing.year);
    formData.append('horsepower', listing.horsepower);
    formData.append('description', listing.description);
    formData.append('availabilityNote', listing.availabilityNote);
    formData.append('village', listing.village);
    formData.append('hourlyRate', String(listing.hourlyRate));
    formData.append('minimumHours', String(listing.minimumHours));
    formData.append('withDriver', String(listing.withDriver));
    formData.append('selfDrive', String(listing.selfDrive));
    formData.append('delivery', String(listing.delivery));
    formData.append('pickup', String(listing.pickup));
    for (const photo of photos) {
      formData.append('photos', photo, photo.name);
    }
    return formData;
  }
}
