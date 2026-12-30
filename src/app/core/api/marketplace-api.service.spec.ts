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
