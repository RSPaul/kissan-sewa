import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageService } from '../../../shared/language';
import { EquipmentListing, ListingStatus, MarketplaceApiService } from '../../../core/api/marketplace-api.service';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard implements OnInit {
  protected readonly language = inject(LanguageService);
  protected readonly listings = signal<EquipmentListing[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal('');
  protected readonly deletingListingId = signal('');
  private readonly api = inject(MarketplaceApiService);

  ngOnInit(): void {
    this.loadListings();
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
