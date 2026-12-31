import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Booking, BookingStatus, MarketplaceApiService } from '../../../core/api/marketplace-api.service';
import { LanguageService } from '../../../shared/language';

type BookingTab = 'mine' | 'incoming';

@Component({
  selector: 'app-bookings',
  imports: [RouterLink],
  templateUrl: './bookings.html',
  styleUrl: './bookings.scss',
})
export class Bookings implements OnInit {
  protected readonly language = inject(LanguageService);
  protected readonly renterBookings = signal<Booking[]>([]);
  protected readonly incomingBookings = signal<Booking[]>([]);
  protected readonly activeTab = signal<BookingTab>('mine');
  protected readonly loading = signal(true);
  protected readonly error = signal('');
  protected readonly activeAction = signal('');
  private readonly api = inject(MarketplaceApiService);
  private readonly router = inject(Router);

  ngOnInit(): void {
    this.loadBookings();
  }

  protected loadBookings(): void {
    this.loading.set(true);
    this.error.set('');
    forkJoin({
      mine: this.api.listMyBookings(),
      incoming: this.api.listOwnerBookingRequests(),
    }).subscribe({
      next: ({ mine, incoming }) => {
        this.renterBookings.set(mine);
        this.incomingBookings.set(incoming);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        console.error('Unable to load booking requests.', error);
        this.loading.set(false);
        if (error instanceof HttpErrorResponse && error.status === 401) {
          void this.router.navigateByUrl('/login');
          return;
        }
        this.error.set(this.language.copy().bookingsLoadError);
      },
    });
  }

  protected setActiveTab(tab: BookingTab): void {
    this.activeTab.set(tab);
  }

  protected visibleBookings(): Booking[] {
    return this.activeTab() === 'mine' ? this.renterBookings() : this.incomingBookings();
  }

  protected statusLabel(status: BookingStatus): string {
    const copy = this.language.copy();
    if (status === 'requested') return copy.bookingStatusRequested;
    if (status === 'confirmed') return copy.bookingStatusConfirmed;
    if (status === 'rejected') return copy.bookingStatusRejected;
    if (status === 'cancelled') return copy.bookingStatusCancelled;
    return `${copy.bookingStatusOther}: ${status.replaceAll('_', ' ')}`;
  }

  protected formatDateTime(value: string): string {
    return new Date(value).toLocaleString();
  }

  protected formatTotal(booking: Booking): string {
    return `${booking.currencyCode === 'INR' ? '₹' : `${booking.currencyCode} `}${booking.estimatedTotal.toLocaleString('en-IN')}`;
  }

  protected decide(booking: Booking, decision: 'approve' | 'reject'): void {
    if (this.activeAction()) return;
    this.activeAction.set(booking.id);
    this.error.set('');
    this.api.decideBooking(booking.id, decision).subscribe({
      next: (updated) => {
        this.incomingBookings.update((bookings) =>
          bookings.map((item) => (item.id === updated.id ? updated : item)),
        );
        this.activeAction.set('');
      },
      error: (error: unknown) => {
        console.error('Unable to update a booking request.', error);
        this.error.set(this.language.copy().bookingActionError);
        this.activeAction.set('');
      },
    });
  }

  protected cancel(booking: Booking): void {
    if (this.activeAction()) return;
    this.activeAction.set(booking.id);
    this.error.set('');
    this.api.cancelBooking(booking.id).subscribe({
      next: (updated) => {
        this.renterBookings.update((bookings) =>
          bookings.map((item) => (item.id === updated.id ? updated : item)),
        );
        this.activeAction.set('');
      },
      error: (error: unknown) => {
        console.error('Unable to cancel a booking request.', error);
        this.error.set(this.language.copy().bookingActionError);
        this.activeAction.set('');
      },
    });
  }
}
