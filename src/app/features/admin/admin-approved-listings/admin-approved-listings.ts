import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  EquipmentListing,
  MarketplaceApiService,
} from '../../../core/api/marketplace-api.service';
import { AdminMenu } from '../../../shared/admin-menu/admin-menu';
import { LanguageService } from '../../../shared/language';

@Component({
  selector: 'app-admin-approved-listings',
  imports: [AdminMenu, RouterLink],
  templateUrl: './admin-approved-listings.html',
  styleUrl: './admin-approved-listings.scss',
})
export class AdminApprovedListings implements OnInit {
  protected readonly language = inject(LanguageService);
  protected readonly listings = signal<EquipmentListing[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal('');
  protected readonly loginRequired = signal(false);
  private readonly api = inject(MarketplaceApiService);

  ngOnInit(): void {
    this.loadListings();
  }

  protected loadListings(): void {
    this.loading.set(true);
    this.error.set('');
    this.loginRequired.set(false);
    this.api.listApprovedEquipment().subscribe({
      next: (listings) => {
        this.listings.set(listings);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        console.error('Unable to load approved equipment listings.', error);
        this.loginRequired.set(error instanceof HttpErrorResponse && error.status === 401);
        this.error.set(
          error instanceof HttpErrorResponse && error.status === 403
            ? this.language.copy().reviewAccessDenied
            : this.language.copy().approvedQueueLoadError,
        );
        this.loading.set(false);
      },
    });
  }

}
