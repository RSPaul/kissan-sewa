import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { LanguageService } from '../../../shared/language';
import {
  ApiUser,
  EquipmentListing,
  ListingStatus,
  MarketplaceApiService,
} from '../../../core/api/marketplace-api.service';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard implements OnInit {
  protected readonly language = inject(LanguageService);
  protected readonly user = signal<ApiUser | null>(null);
  protected readonly listings = signal<EquipmentListing[]>([]);
  protected readonly loading = signal(true);
  protected readonly loadingUser = signal(true);
  protected readonly showingListingsOnly = signal(false);
  protected readonly error = signal('');
  protected readonly accountError = signal('');
  protected readonly userLoadFailed = signal(false);
  protected readonly deletingListingId = signal('');
  protected readonly displayName = computed(() => {
    const user = this.user();
    return user?.fullName?.trim() || user?.phoneNumber || this.language.copy().userGreetingFallback;
  });
  private readonly api = inject(MarketplaceApiService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  constructor() {
    this.showingListingsOnly.set(this.route.snapshot.queryParamMap.get('view') === 'listings');
    this.route.queryParamMap
      .pipe(takeUntilDestroyed())
      .subscribe((params) => this.showingListingsOnly.set(params.get('view') === 'listings'));
  }

  ngOnInit(): void {
    this.loadListings();
    this.loadCurrentUser();
  }

  protected loadCurrentUser(): void {
    this.loadingUser.set(true);
    this.userLoadFailed.set(false);
    this.accountError.set('');
    this.api.currentUser().subscribe({
      next: (user) => {
        this.user.set(user);
        this.loadingUser.set(false);
      },
      error: (error: unknown) => {
        console.error('Unable to load the signed-in user for the dashboard.', error);
        this.loadingUser.set(false);
        if (error instanceof HttpErrorResponse && error.status === 401) {
          void this.router.navigateByUrl('/login');
          return;
        }
        this.userLoadFailed.set(true);
        this.accountError.set(this.language.copy().userProfileLoadError);
      },
    });
  }

  protected loadListings(): void {
    this.loading.set(true);
    this.error.set('');
    this.api.listMyEquipment().subscribe({
      next: (listings) => {
        this.listings.set(listings);
        this.loading.set(false);
      },
      error: (error) => {
        console.error('Unable to load equipment listings.', error);
        this.error.set(this.language.copy().listingLoadError);
        this.loading.set(false);
      },
    });
  }

  protected statusLabel(status: ListingStatus): string {
    const copy = this.language.copy();
    if (status === 'draft') return copy.listingStatusDraft;
    if (status === 'pending_review') return copy.listingStatusReview;
    if (status === 'verified') return copy.listingStatusVerified;
    if (status === 'rejected') return copy.listingStatusRejected;
    if (status === 'changes_requested') return copy.listingStatusChangesRequested;
    return copy.listingStatusUnknown;
  }

  protected deleteDraft(listingId: string): void {
    if (this.deletingListingId() || !window.confirm(this.language.copy().deleteDraftConfirmation)) return;
    this.deletingListingId.set(listingId);
    this.api.deleteEquipmentListing(listingId).subscribe({
      next: () => {
        this.listings.update((listings) => listings.filter((listing) => listing.id !== listingId));
        this.deletingListingId.set('');
      },
      error: (error) => {
        console.error('Unable to delete equipment listing draft.', error);
        this.error.set(this.language.copy().listingDeleteError);
        this.deletingListingId.set('');
      },
    });
  }
}
