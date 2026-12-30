import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import {
  EquipmentListing,
  MarketplaceApiService,
} from '../../../core/api/marketplace-api.service';
import { AdminMenu } from '../../../shared/admin-menu/admin-menu';
import { LanguageService } from '../../../shared/language';

type ReviewDecision = 'verified' | 'rejected';

interface DecisionConfirmation {
  listing: EquipmentListing;
  decision: ReviewDecision;
}

@Component({
  selector: 'app-admin-review-queue',
  imports: [AdminMenu, RouterLink],
  templateUrl: './admin-review-queue.html',
  styleUrl: './admin-review-queue.scss',
})
export class AdminReviewQueue implements OnInit {
  protected readonly language = inject(LanguageService);
  protected readonly listings = signal<EquipmentListing[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal('');
  protected readonly loginRequired = signal(false);
  protected readonly confirmation = signal<DecisionConfirmation | null>(null);
  protected readonly confirmationReason = signal('');
  protected readonly savingId = signal('');
  private readonly api = inject(MarketplaceApiService);

  ngOnInit(): void {
    this.loadListings();
  }

  protected loadListings(): void {
    this.loading.set(true);
    this.error.set('');
    this.loginRequired.set(false);
    this.api.listPendingReviewEquipment().subscribe({
      next: (listings) => {
        this.listings.set(listings);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        console.error('Unable to load equipment listings for review.', error);
        this.loginRequired.set(
          error instanceof HttpErrorResponse && error.status === 401,
        );
        this.error.set(
          error instanceof HttpErrorResponse && error.status === 403
            ? this.language.copy().reviewAccessDenied
            : this.language.copy().reviewQueueLoadError,
        );
        this.loading.set(false);
      },
    });
  }

  protected requestDecision(listing: EquipmentListing, decision: ReviewDecision): void {
    this.confirmation.set({ listing, decision });
    this.confirmationReason.set('');
    this.error.set('');
  }

  protected cancelConfirmation(): void {
    if (this.savingId()) return;
    this.confirmation.set(null);
    this.confirmationReason.set('');
  }

  protected updateConfirmationReason(event: Event): void {
    this.confirmationReason.set((event.target as HTMLTextAreaElement).value);
  }

  protected async confirmDecision(): Promise<void> {
    const confirmation = this.confirmation();
    if (!confirmation) return;
    const reason =
      confirmation.decision === 'rejected' ? this.confirmationReason().trim() : undefined;
    if (confirmation.decision === 'rejected' && !reason) return;
    await this.submitDecision(confirmation.listing.id, confirmation.decision, reason);
  }

  private async submitDecision(
    listingId: string,
    decision: 'verified' | 'rejected',
    reason?: string,
  ): Promise<void> {
    if (this.savingId()) return;
    this.savingId.set(listingId);
    this.error.set('');
    try {
      await firstValueFrom(this.api.reviewEquipmentListing(listingId, decision, reason));
      this.listings.update((items) => items.filter((item) => item.id !== listingId));
      this.confirmation.set(null);
      this.confirmationReason.set('');
    } catch (error) {
      console.error(`Unable to ${decision === 'verified' ? 'approve' : 'reject'} listing.`, error);
      this.error.set(this.language.copy().reviewActionError);
    } finally {
      this.savingId.set('');
    }
  }
}
