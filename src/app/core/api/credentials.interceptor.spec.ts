import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { credentialsInterceptor } from './credentials.interceptor';

describe('credentialsInterceptor', () => {
  let http: HttpClient;
  let testingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([credentialsInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    testingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => testingController.verify());

  it('sends credentials to the application API but not to the public geocoder', () => {
    http.get('/api/v1/auth/me').subscribe();
    const apiRequest = testingController.expectOne('/api/v1/auth/me');
    expect(apiRequest.request.withCredentials).toBeTrue();
    apiRequest.flush({});

    http.get('https://photon.komoot.io/api/?q=Kalo+Majra').subscribe();
    const geocoderRequest = testingController.expectOne(
      'https://photon.komoot.io/api/?q=Kalo+Majra',
    );
    expect(geocoderRequest.request.withCredentials).toBeFalse();
    geocoderRequest.flush({ features: [] });
  });
});
