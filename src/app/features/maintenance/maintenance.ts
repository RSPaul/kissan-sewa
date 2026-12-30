import { Component, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { MarketplaceApiService } from '../../core/api/marketplace-api.service';
import { LanguageService } from '../../shared/language';

@Component({
  selector: 'app-maintenance',
  templateUrl: './maintenance.html',
  styleUrl: './maintenance.scss',
})
export class Maintenance implements OnInit {
  protected readonly language = inject(LanguageService);
  protected readonly checking = signal(true);
  protected readonly unavailable = signal(false);
  private readonly api = inject(MarketplaceApiService);
  private readonly router = inject(Router);

  ngOnInit(): void {
    this.checkAvailability();
  }

  protected checkAvailability(): void {
    this.checking.set(true);
    this.unavailable.set(false);
    this.api.applicationStatus().subscribe({
      next: ({ online }) => {
        this.checking.set(false);
        if (online) void this.router.navigateByUrl('/');
      },
      error: (error: unknown) => {
        console.error('Unable to check application availability from the maintenance page.', error);
        this.unavailable.set(true);
        this.checking.set(false);
      },
    });
  }
}
