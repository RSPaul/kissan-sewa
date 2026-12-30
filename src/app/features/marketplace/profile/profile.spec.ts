import { provideRouter } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import {
  ApiUser,
  MarketplaceApiService,
} from '../../../core/api/marketplace-api.service';
import { LanguageService } from '../../../shared/language';
import { Profile } from './profile';

const user: ApiUser = {
  id: 'user-id',
  phoneNumber: '9876543210',
  accountStatus: 'active',
  fullName: 'Aman Singh',
  village: 'Sample village',
  preferredLanguage: 'en',
};

describe('Profile', () => {
  let api: jasmine.SpyObj<MarketplaceApiService>;

  beforeEach(async () => {
    api = jasmine.createSpyObj<MarketplaceApiService>('MarketplaceApiService', [
      'currentUser',
      'updateUserName',
    ]);
    api.currentUser.and.returnValue(of(user));
    api.updateUserName.and.returnValue(of(user));

    await TestBed.configureTestingModule({
      imports: [Profile],
      providers: [
        provideRouter([]),
        { provide: MarketplaceApiService, useValue: api },
      ],
    }).compileComponents();
  });

  it('loads the signed-in user name into the profile form', async () => {
    TestBed.inject(LanguageService).setLanguage('en');
    const fixture = TestBed.createComponent(Profile);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect((fixture.nativeElement.querySelector('#profile-full-name') as HTMLInputElement).value)
      .toBe('Aman Singh');
  });

  it('saves the updated name and confirms the profile was saved', async () => {
    TestBed.inject(LanguageService).setLanguage('en');
    api.updateUserName.and.returnValue(of({ ...user, fullName: 'Aman Kaur' }));
    const fixture = TestBed.createComponent(Profile);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const input = fixture.nativeElement.querySelector('#profile-full-name') as HTMLInputElement;
    input.value = 'Aman Kaur';
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    (fixture.nativeElement.querySelector('.profile-form') as HTMLFormElement).dispatchEvent(
      new Event('submit', { bubbles: true, cancelable: true }),
    );
    await fixture.whenStable();
    fixture.detectChanges();

    expect(api.updateUserName).toHaveBeenCalledOnceWith('Aman Kaur');
    expect(fixture.nativeElement.querySelector('.profile-success').textContent).toContain(
      'Your profile has been updated.',
    );
  });
});
