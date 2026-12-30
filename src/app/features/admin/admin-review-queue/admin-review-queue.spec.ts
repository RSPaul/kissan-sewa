import { provideRouter } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { EquipmentListing, MarketplaceApiService } from '../../../core/api/marketplace-api.service';
import { AdminReviewQueue } from './admin-review-queue';

const listing: EquipmentListing = {
  id: 'listing-1',
  equipmentType: 'Tractor',
  equipmentName: 'Farm tractor',
  brandModel: 'Farm model',
  year: 2019,
  horsepower: 45,
  description: null,
  availabilityNote: null,
  village: 'Sample village',
  latitude: null,
  longitude: null,
  hourlyRate: 900,
  minimumHours: 1,
  withDriver: true,
  selfDrive: false,
  delivery: false,
  pickup: true,
  status: 'pending_review',
  reviewReason: null,
  updatedAt: '2026-12-30T00:00:00.000Z',
  photos: [],
};

describe('AdminReviewQueue', () => {
  let api: jasmine.SpyObj<MarketplaceApiService>;

  beforeEach(async () => {
    api = jasmine.createSpyObj<MarketplaceApiService>('MarketplaceApiService', [
      'listPendingReviewEquipment',
      'reviewEquipmentListing',
      'logout',
    ]);
    api.listPendingReviewEquipment.and.returnValue(of([listing]));
    api.reviewEquipmentListing.and.returnValue(of(void 0));
    api.logout.and.returnValue(of(void 0));

    await TestBed.configureTestingModule({
      imports: [AdminReviewQueue],
      providers: [
        provideRouter([]),
        { provide: MarketplaceApiService, useValue: api },
      ],
    }).compileComponents();
  });

  async function createQueue() {
    const fixture = TestBed.createComponent(AdminReviewQueue);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
    return fixture;
  }

  it('shows admin navigation in a sidebar across listings, users, settings, and sign out', async () => {
    const fixture = await createQueue();
    const sidebar = fixture.nativeElement.querySelector('.admin-sidebar') as HTMLElement;

    expect(sidebar).toBeTruthy();
    expect(
      Array.from(sidebar.querySelectorAll('nav a')).map((link) => link.getAttribute('href')),
    ).toEqual(['/admin/reviews', '/admin/users', '/admin/settings']);
    expect(sidebar.querySelector('.logout-button')).toBeTruthy();
  });

  it('requires an explicit confirmation before approving a listing', async () => {
    const fixture = await createQueue();
    const approveButton = fixture.nativeElement.querySelector('.approve-listing') as HTMLButtonElement;
    approveButton.click();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[role="alertdialog"]')).toBeTruthy();
    expect(api.reviewEquipmentListing).not.toHaveBeenCalled();

    (fixture.nativeElement.querySelector('.confirm-decision') as HTMLButtonElement).click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(api.reviewEquipmentListing).toHaveBeenCalledWith('listing-1', 'verified', undefined);
    expect(fixture.nativeElement.querySelector('[role="alertdialog"]')).toBeNull();
  });

  it('confirms rejection with the reason entered in the dialog', async () => {
    const fixture = await createQueue();
    (fixture.nativeElement.querySelector('.reject-listing') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(api.reviewEquipmentListing).not.toHaveBeenCalled();

    const reason = fixture.nativeElement.querySelector('#decision-reason') as HTMLTextAreaElement;
    reason.value = 'Photo does not show the equipment clearly.';
    reason.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    (fixture.nativeElement.querySelector('.confirm-decision') as HTMLButtonElement).click();
    await fixture.whenStable();

    expect(api.reviewEquipmentListing).toHaveBeenCalledWith(
      'listing-1',
      'rejected',
      'Photo does not show the equipment clearly.',
    );
  });
});
