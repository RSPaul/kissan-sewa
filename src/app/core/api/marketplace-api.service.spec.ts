import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { MarketplaceApiService, ListingFormData } from './marketplace-api.service';

const listing: ListingFormData = {
  equipmentType: 'Tractor',
  equipmentName: 'Farm tractor',
  brandModel: 'Sample model',
  year: '2019',
  horsepower: '45',
  description: '',
  availabilityNote: 'Weekdays',
  village: 'Sample village',
  latitude: null,
  longitude: null,
  hourlyRate: 900,
  minimumHours: 2,
  withDriver: true,
  selfDrive: false,
  delivery: false,
  pickup: true,
};

describe('MarketplaceApiService', () => {
  let service: MarketplaceApiService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(MarketplaceApiService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('creates a development session through the versioned API', () => {
    service.demoSession('9876543210').subscribe();

    const request = http.expectOne('/api/v1/auth/demo-session');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ phoneNumber: '9876543210' });
    request.flush({ data: { user: { id: 'user-id' } } });
  });

  it('updates the signed-in user name without changing other profile fields', () => {
    service.updateUserName('Aman Singh').subscribe((user) =>
      expect(user.fullName).toBe('Aman Singh'),
    );

    const request = http.expectOne('/api/v1/auth/me/name');
    expect(request.request.method).toBe('PATCH');
    expect(request.request.body).toEqual({ fullName: 'Aman Singh' });
    request.flush({ data: { user: { id: 'user-id', fullName: 'Aman Singh' } } });
  });

  it('sends listing fields and photo files as multipart form data', () => {
    const photo = new File(['image'], 'tractor.jpg', { type: 'image/jpeg' });
    service.createEquipmentListing(listing, [photo]).subscribe();

    const request = http.expectOne('/api/v1/listings');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toBeInstanceOf(FormData);
    expect(request.request.body.get('equipmentName')).toBe('Farm tractor');
    expect(request.request.body.get('latitude')).toBe('');
    expect(request.request.body.get('longitude')).toBe('');
    expect(request.request.body.get('withDriver')).toBe('true');
    expect(request.request.body.getAll('photos')).toEqual([photo]);
    request.flush({ data: { listing: { id: 'listing-id' } } });
  });

  it('deletes a draft listing through the versioned API', () => {
    service.deleteEquipmentListing('draft-id').subscribe();

    const request = http.expectOne('/api/v1/listings/draft-id');
    expect(request.request.method).toBe('DELETE');
    request.flush(null);
  });

  it('loads all public marketplace pages until the last batch', () => {
    let loadedCount = 0;
    service.listMarketplaceEquipment().subscribe((listings) => (loadedCount = listings.length));

    const request = http.expectOne('/api/v1/marketplace/listings?limit=100&offset=0');
    expect(request.request.method).toBe('GET');
    request.flush({
      data: {
        listings: Array.from({ length: 100 }, (_, index) => ({ id: String(index) })),
        limit: 100,
        offset: 0,
      },
    });

    const nextPage = http.expectOne('/api/v1/marketplace/listings?limit=100&offset=100');
    nextPage.flush({ data: { listings: [{ id: '100' }], limit: 100, offset: 100 } });
    expect(loadedCount).toBe(101);
  });

  it('creates a booking request and loads renter and owner booking lists', () => {
    const booking = {
      id: 'booking-id',
      bookingReference: 'BOOKINGREF',
      equipmentId: 'equipment-id',
      equipmentName: 'Farm tractor',
      village: 'Sample village',
      renterName: 'Aman Singh',
      ownerName: 'Harjit Singh',
      startAt: '2027-01-02T04:30:00.000Z',
      endAt: '2027-01-02T06:30:00.000Z',
      requestedHours: 2,
      estimatedTotal: 1800,
      currencyCode: 'INR',
      driverMode: 'with_driver' as const,
      fulfilmentMode: 'renter_pickup' as const,
      status: 'requested' as const,
      createdAt: '2026-12-30T16:00:00.000Z',
    };

    service
      .createBooking({
        equipmentId: booking.equipmentId,
        startAt: booking.startAt,
        endAt: booking.endAt,
        driverMode: booking.driverMode,
        fulfilmentMode: booking.fulfilmentMode,
      })
      .subscribe((result) => expect(result).toEqual(booking));
    const create = http.expectOne('/api/v1/bookings');
    expect(create.request.method).toBe('POST');
    create.flush({ data: { booking } });

    service.listMyBookings().subscribe((result) => expect(result).toEqual([booking]));
    const mine = http.expectOne('/api/v1/bookings/mine');
    expect(mine.request.method).toBe('GET');
    mine.flush({ data: { bookings: [booking] } });

    service.listOwnerBookingRequests().subscribe((result) => expect(result).toEqual([booking]));
    const owner = http.expectOne('/api/v1/bookings/owner');
    expect(owner.request.method).toBe('GET');
    owner.flush({ data: { bookings: [booking] } });

    service.decideBooking(booking.id, 'approve').subscribe();
    const decision = http.expectOne('/api/v1/bookings/booking-id/decision');
    expect(decision.request.method).toBe('PATCH');
    expect(decision.request.body).toEqual({ decision: 'approve' });
    decision.flush({ data: { booking: { ...booking, status: 'confirmed' } } });

    service.cancelBooking(booking.id).subscribe();
    const cancel = http.expectOne('/api/v1/bookings/booking-id/cancel');
    expect(cancel.request.method).toBe('POST');
    cancel.flush({ data: { booking: { ...booking, status: 'cancelled' } } });
  });

  it('updates an equipment listing map location', () => {
    service
      .updateEquipmentLocation('listing-id', { latitude: 30.9, longitude: 76.8 })
      .subscribe((result) => expect(result.id).toBe('listing-id'));

    const request = http.expectOne('/api/v1/listings/listing-id/location');
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual({ latitude: 30.9, longitude: 76.8 });
    request.flush({ data: { listing: { id: 'listing-id' } } });
  });

  it('signs an administrator in and loads the protected review queue', () => {
    service.adminLogin('admin@example.com', 'password-for-testing').subscribe();
    const login = http.expectOne('/api/v1/admin/auth/login');
    expect(login.request.method).toBe('POST');
    expect(login.request.body).toEqual({
      email: 'admin@example.com',
      password: 'password-for-testing',
    });
    login.flush({ data: { admin: { email: 'admin@example.com' } } });

    service.listPendingReviewEquipment().subscribe((listings) => expect(listings).toEqual([]));
    const queue = http.expectOne('/api/v1/admin/listings/pending');
    expect(queue.request.method).toBe('GET');
    queue.flush({ data: { listings: [] } });
  });

  it('loads approved listings from their separate admin endpoint', () => {
    service.listApprovedEquipment().subscribe((listings) => expect(listings).toEqual([]));

    const request = http.expectOne('/api/v1/admin/listings/approved');
    expect(request.request.method).toBe('GET');
    request.flush({ data: { listings: [] } });
  });

  it('loads users through the protected administrator endpoint', () => {
    service.listAdminUsers().subscribe((users) => expect(users).toEqual([]));

    const request = http.expectOne('/api/v1/admin/users?limit=100');
    expect(request.request.method).toBe('GET');
    request.flush({ data: { users: [] } });
  });

  it('loads application and equipment commission settings', () => {
    service.getAdminSettings().subscribe((settings) =>
      expect(settings).toEqual({
        online: true,
        commissions: [{ equipmentType: 'Tractor', percentage: 5 }],
      }),
    );

    const request = http.expectOne('/api/v1/admin/settings');
    expect(request.request.method).toBe('GET');
    request.flush({
      data: { online: true, commissions: [{ equipmentType: 'Tractor', percentage: 5 }] },
    });
  });

  it('updates application availability and equipment type commission', () => {
    service.updateApplicationAvailability(false).subscribe();
    const availability = http.expectOne('/api/v1/admin/settings/application');
    expect(availability.request.method).toBe('PUT');
    expect(availability.request.body).toEqual({ online: false });
    availability.flush(null);

    service.updateEquipmentTypeCommission('Tractor', 7.5).subscribe();
    const commission = http.expectOne('/api/v1/admin/settings/commissions');
    expect(commission.request.method).toBe('PUT');
    expect(commission.request.body).toEqual({ equipmentType: 'Tractor', percentage: 7.5 });
    commission.flush(null);
  });

  it('reads public application availability for route gating', () => {
    service.applicationStatus().subscribe((status) => expect(status).toEqual({ online: false }));

    const request = http.expectOne('/api/v1/system/status');
    expect(request.request.method).toBe('GET');
    request.flush({ data: { online: false } });
  });

  it('submits the administrator review decision and rejection reason', () => {
    service.reviewEquipmentListing('listing-id', 'rejected', 'Photo is unclear').subscribe();

    const request = http.expectOne('/api/v1/admin/listings/listing-id/review');
    expect(request.request.method).toBe('PATCH');
    expect(request.request.body).toEqual({
      decision: 'rejected',
      reason: 'Photo is unclear',
    });
    request.flush(null);
  });
});
