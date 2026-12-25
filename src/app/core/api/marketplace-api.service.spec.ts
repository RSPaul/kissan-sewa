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

  it('sends listing fields and photo files as multipart form data', () => {
    const photo = new File(['image'], 'tractor.jpg', { type: 'image/jpeg' });
    service.createEquipmentListing(listing, [photo]).subscribe();

    const request = http.expectOne('/api/v1/listings');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toBeInstanceOf(FormData);
    expect(request.request.body.get('equipmentName')).toBe('Farm tractor');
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
});
