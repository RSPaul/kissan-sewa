import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { MarketplaceApiService } from '../../core/api/marketplace-api.service';
import { LanguageService } from '../language';
import { UserMenu } from './user-menu';

describe('UserMenu', () => {
  let api: jasmine.SpyObj<MarketplaceApiService>;

  beforeEach(async () => {
    api = jasmine.createSpyObj<MarketplaceApiService>('MarketplaceApiService', ['logout']);
    api.logout.and.returnValue(of(void 0));

    await TestBed.configureTestingModule({
      imports: [UserMenu],
      providers: [
        provideRouter([]),
        { provide: MarketplaceApiService, useValue: api },
      ],
    }).compileComponents();
  });

  it('starts collapsed and shows the five user menu items when opened', () => {
    TestBed.inject(LanguageService).setLanguage('en');
    const fixture = TestBed.createComponent(UserMenu);
    fixture.detectChanges();

    const toggle = fixture.nativeElement.querySelector('.menu-toggle') as HTMLButtonElement;
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(toggle.querySelector('.tractor-idle')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('.user-menu-drawer')).toBeNull();

    toggle.click();
    fixture.detectChanges();
    expect(toggle.querySelector('.tractor-idle')).toBeNull();
    expect((toggle.querySelector('.tractor-running') as HTMLImageElement).getAttribute('src'))
      .toBe('/icons/tractor-running.gif');

    const menuItems = Array.from(
      fixture.nativeElement.querySelectorAll('.user-menu-drawer a, .logout-button'),
    ) as HTMLElement[];
    expect(menuItems.map((item) => item.textContent?.trim())).toEqual([
      'Dashboard',
      'My Bookings',
      'My Listings',
      'Profile',
      'Logout',
    ]);
    expect((menuItems[1] as HTMLAnchorElement).getAttribute('href')).toBe('/bookings');
    expect((menuItems[2] as HTMLAnchorElement).getAttribute('href')).toBe(
      '/dashboard?view=listings',
    );

    toggle.click();
    fixture.detectChanges();
    expect(toggle.querySelector('.tractor-idle')).not.toBeNull();
    expect(toggle.querySelector('.tractor-running')).toBeNull();
  });

  it('logs the user out and returns to the home page', async () => {
    const router = TestBed.inject(Router);
    const navigate = spyOn(router, 'navigateByUrl').and.returnValue(Promise.resolve(true));
    const fixture = TestBed.createComponent(UserMenu);
    fixture.detectChanges();
    fixture.nativeElement.querySelector('.menu-toggle').click();
    fixture.detectChanges();
    fixture.nativeElement.querySelector('.logout-button').click();
    await fixture.whenStable();

    expect(api.logout).toHaveBeenCalledTimes(1);
    expect(navigate).toHaveBeenCalledOnceWith('/');
  });
});
