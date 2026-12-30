import { provideRouter } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import {
  ApiUser,
  MarketplaceApiService,
} from '../../../core/api/marketplace-api.service';
import { LanguageService } from '../../../shared/language';
import { Dashboard } from './dashboard';

const user: ApiUser = {
  id: 'user-id',
  phoneNumber: '9876543210',
  accountStatus: 'active',
  fullName: 'Aman Singh',
  village: 'Sample village',
  preferredLanguage: 'en',
};

describe('Dashboard', () => {
  let api: jasmine.SpyObj<MarketplaceApiService>;

  beforeEach(async () => {
    api = jasmine.createSpyObj<MarketplaceApiService>('MarketplaceApiService', [
      'listMyEquipment',
      'currentUser',
    ]);
    api.listMyEquipment.and.returnValue(of([]));
    api.currentUser.and.returnValue(of(user));

    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [
        provideRouter([]),
        { provide: MarketplaceApiService, useValue: api },
      ],
    }).compileComponents();
  });

  it('greets the signed-in user by their profile name', async () => {
    TestBed.inject(LanguageService).setLanguage('en');
    const fixture = TestBed.createComponent(Dashboard);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.user-greeting').textContent).toContain(
      'Hi, Aman Singh',
    );
  });

});
