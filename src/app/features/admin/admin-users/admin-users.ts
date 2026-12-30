import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MarketplaceApiService, AdminUser } from '../../../core/api/marketplace-api.service';
import { LanguageService } from '../../../shared/language';
import { AdminMenu } from '../../../shared/admin-menu/admin-menu';

@Component({
  selector: 'app-admin-users',
  imports: [AdminMenu, DatePipe, RouterLink],
  templateUrl: './admin-users.html',
  styleUrl: './admin-users.scss',
})
export class AdminUsers implements OnInit {
  protected readonly language = inject(LanguageService);
  protected readonly users = signal<AdminUser[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal('');
  protected readonly loginRequired = signal(false);
  private readonly api = inject(MarketplaceApiService);

  ngOnInit(): void {
    this.loadUsers();
  }

  protected loadUsers(): void {
    this.loading.set(true);
    this.error.set('');
    this.loginRequired.set(false);
    this.api.listAdminUsers().subscribe({
      next: (users) => {
        this.users.set(users);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        console.error('Unable to load users in the administrator console.', error);
        this.loginRequired.set(error instanceof HttpErrorResponse && error.status === 401);
        this.error.set(
          error instanceof HttpErrorResponse && error.status === 403
            ? this.language.copy().adminUsersAccessDenied
            : this.language.copy().adminUsersLoadError,
        );
        this.loading.set(false);
      },
    });
  }

  protected accountStatusLabel(status: AdminUser['accountStatus']): string {
    const copy = this.language.copy();
    return status === 'active'
      ? copy.userStatusActive
      : status === 'suspended'
        ? copy.userStatusSuspended
        : copy.userStatusClosed;
  }

  protected verificationStatusLabel(status: AdminUser['verificationStatus']): string {
    const copy = this.language.copy();
    return status === 'verified'
      ? copy.userVerificationVerified
      : status === 'pending'
        ? copy.userVerificationPending
        : status === 'rejected'
          ? copy.userVerificationRejected
          : copy.userVerificationUnverified;
  }
}
