import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { AddressSuggestion, GeocodingService } from './geocoding.service';

describe('GeocodingService', () => {
  let service: GeocodingService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(GeocodingService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('maps Photon address suggestions to safe map coordinates and a locality', () => {
    let suggestions: AddressSuggestion[] = [];
    service.searchAddresses('Kalo Majra').subscribe((results) => (suggestions = results));

    const request = http.expectOne(
      (candidate) =>
        candidate.url === 'https://photon.komoot.io/api/' &&
        candidate.params.get('q') === 'Kalo Majra' &&
        candidate.params.get('limit') === '5' &&
        candidate.params.get('countrycode') === 'IN' &&
        candidate.params.get('lat') === '30.9' &&
        candidate.params.get('lon') === '76.8',
    );
    request.flush({
      features: [
        {
          geometry: { coordinates: [76.8, 30.9] },
          properties: {
            name: 'Kalo Majra',
            osm_value: 'village',
            county: 'Bassi Pathana Tahsil',
            state: 'Punjab',
            country: 'India',
          },
        },
        {
          geometry: { coordinates: [181, 30.9] },
          properties: { name: 'Invalid result' },
        },
      ],
    });

    expect(suggestions).toEqual([
      {
        label: 'Kalo Majra, Bassi Pathana Tahsil, Punjab, India',
        latitude: 30.9,
        longitude: 76.8,
        locality: 'Kalo Majra',
      },
    ]);
  });
});
