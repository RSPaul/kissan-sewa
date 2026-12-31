import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { EMPTY, Observable, expand, map, reduce } from 'rxjs';

export interface ApiUser {
  id: string;
  phoneNumber: string | null;
  accountStatus: 'active' | 'suspended' | 'closed';
  fullName: string | null;
  village: string | null;
  preferredLanguage: 'pa' | 'hi' | 'en';
}

export interface AdminUser {
  id: string;
  phoneNumber: string;
  accountStatus: 'active' | 'suspended' | 'closed';
  verificationStatus: 'unverified' | 'pending' | 'verified' | 'rejected';
  fullName: string | null;
  village: string | null;
  createdAt: string;
}

export interface EquipmentTypeCommission {
  equipmentType: string;
  percentage: number | null;
}

export interface AdminSettings {
  online: boolean;
  commissions: EquipmentTypeCommission[];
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
  latitude: number | null;
  longitude: number | null;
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

export interface EquipmentListing
  extends Omit<ListingFormData, 'year' | 'horsepower' | 'description' | 'availabilityNote'> {
  id: string;
  year: number | null;
  horsepower: number | null;
  description: string | null;
  availabilityNote: string | null;
  status: ListingStatus;
  reviewReason: string | null;
  updatedAt: string;
  photos: ListingPhoto[];
  ownerName?: string | null;
  ownerPhoneNumber?: string | null;
}

export type BookingStatus =
  | 'requested'
  | 'confirmed'
  | 'rejected'
  | 'cancelled'
  | 'in_progress'
  | 'completed'
  | 'disputed'
  | 'refund_pending'
  | 'refunded'
  | 'expired'
  | 'accepted_awaiting_payment'
  | 'draft';

export interface Booking {
  id: string;
  bookingReference: string;
  equipmentId: string;
  equipmentName: string;
  village: string;
  renterName: string | null;
  ownerName: string | null;
  startAt: string;
  endAt: string;
  requestedHours: number;
  estimatedTotal: number;
  currencyCode: string;
  driverMode: 'with_driver' | 'self_drive';
  fulfilmentMode: 'owner_delivery' | 'renter_pickup';
  status: BookingStatus;
  createdAt: string;
}

export interface CreateBookingRequest {
  equipmentId: string;
  startAt: string;
  endAt: string;
  driverMode: 'with_driver' | 'self_drive';
  fulfilmentMode: 'owner_delivery' | 'renter_pickup';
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

  updateUserName(fullName: string): Observable<ApiUser> {
    return this.http
      .patch<ApiEnvelope<{ user: ApiUser }>>(`${this.apiUrl}/auth/me/name`, { fullName })
      .pipe(map((response) => response.data.user));
  }

  logout(): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/auth/logout`, {});
  }

  adminLogin(email: string, password: string): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/admin/auth/login`, { email, password });
  }

  listPendingReviewEquipment(): Observable<EquipmentListing[]> {
    return this.http
      .get<ApiEnvelope<{ listings: EquipmentListing[] }>>(`${this.apiUrl}/admin/listings/pending`)
      .pipe(map((response) => response.data.listings));
  }

  listApprovedEquipment(): Observable<EquipmentListing[]> {
    return this.http
      .get<ApiEnvelope<{ listings: EquipmentListing[] }>>(`${this.apiUrl}/admin/listings/approved`)
      .pipe(map((response) => response.data.listings));
  }

  listAdminUsers(): Observable<AdminUser[]> {
    return this.http
      .get<ApiEnvelope<{ users: AdminUser[] }>>(`${this.apiUrl}/admin/users?limit=100`)
      .pipe(map((response) => response.data.users));
  }

  getAdminSettings(): Observable<AdminSettings> {
    return this.http
      .get<ApiEnvelope<AdminSettings>>(`${this.apiUrl}/admin/settings`)
      .pipe(map((response) => response.data));
  }

  updateApplicationAvailability(online: boolean): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/admin/settings/application`, { online });
  }

  updateEquipmentTypeCommission(equipmentType: string, percentage: number): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/admin/settings/commissions`, {
      equipmentType,
      percentage,
    });
  }

  applicationStatus(): Observable<{ online: boolean }> {
    return this.http
      .get<ApiEnvelope<{ online: boolean }>>(`${this.apiUrl}/system/status`)
      .pipe(map((response) => response.data));
  }

  reviewEquipmentListing(
    id: string,
    decision: 'verified' | 'rejected',
    reason?: string,
  ): Observable<void> {
    return this.http.patch<void>(`${this.apiUrl}/admin/listings/${encodeURIComponent(id)}/review`, {
      decision,
      reason,
    });
  }

  listMyEquipment(): Observable<EquipmentListing[]> {
    return this.http
      .get<ApiEnvelope<{ listings: EquipmentListing[] }>>(`${this.apiUrl}/listings/mine`)
      .pipe(map((response) => response.data.listings));
  }

  listMyBookings(): Observable<Booking[]> {
    return this.http
      .get<ApiEnvelope<{ bookings: Booking[] }>>(`${this.apiUrl}/bookings/mine`)
      .pipe(map((response) => response.data.bookings));
  }

  listOwnerBookingRequests(): Observable<Booking[]> {
    return this.http
      .get<ApiEnvelope<{ bookings: Booking[] }>>(`${this.apiUrl}/bookings/owner`)
      .pipe(map((response) => response.data.bookings));
  }

  createBooking(input: CreateBookingRequest): Observable<Booking> {
    return this.http
      .post<ApiEnvelope<{ booking: Booking }>>(`${this.apiUrl}/bookings`, input)
      .pipe(map((response) => response.data.booking));
  }

  decideBooking(id: string, decision: 'approve' | 'reject'): Observable<Booking> {
    return this.http
      .patch<ApiEnvelope<{ booking: Booking }>>(
        `${this.apiUrl}/bookings/${encodeURIComponent(id)}/decision`,
        { decision },
      )
      .pipe(map((response) => response.data.booking));
  }

  cancelBooking(id: string): Observable<Booking> {
    return this.http
      .post<ApiEnvelope<{ booking: Booking }>>(
        `${this.apiUrl}/bookings/${encodeURIComponent(id)}/cancel`,
        {},
      )
      .pipe(map((response) => response.data.booking));
  }

  listMarketplaceEquipment(): Observable<EquipmentListing[]> {
    const limit = 100;
    const fetchPage = (offset: number) =>
      this.http.get<
        ApiEnvelope<{ listings: EquipmentListing[]; limit: number; offset: number }>
      >(`${this.apiUrl}/marketplace/listings`, { params: { limit, offset } });

    return fetchPage(0).pipe(
      expand((page) =>
        page.data.listings.length < limit
          ? EMPTY
          : fetchPage(page.data.offset + limit),
      ),
      reduce((listings, page) => [...listings, ...page.data.listings], [] as EquipmentListing[]),
    );
  }

  updateEquipmentLocation(
    id: string,
    coordinates: { latitude: number; longitude: number },
  ): Observable<EquipmentListing> {
    return this.http
      .put<ApiEnvelope<{ listing: EquipmentListing }>>(
        `${this.apiUrl}/listings/${encodeURIComponent(id)}/location`,
        coordinates,
      )
      .pipe(map((response) => response.data.listing));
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
    formData.append('latitude', listing.latitude === null ? '' : String(listing.latitude));
    formData.append('longitude', listing.longitude === null ? '' : String(listing.longitude));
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
