import { Component, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter, firstValueFrom } from 'rxjs';
import { MarketplaceApiService } from '../../core/api/marketplace-api.service';
import { LanguageService } from '../language';

@Component({
  selector: 'app-user-menu',
  imports: [RouterLink],
  templateUrl: './user-menu.html',
  styleUrl: './user-menu.scss',
})
export class UserMenu {
  protected readonly language = inject(LanguageService);
  protected readonly expanded = signal(false);
  protected readonly signingOut = signal(false);
  protected readonly error = signal('');
  private readonly api = inject(MarketplaceApiService);
  private readonly router = inject(Router);
  private readonly currentUrl = signal(this.router.url);

  constructor() {
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe((event) => this.currentUrl.set(event.urlAfterRedirects));
  }

  protected toggleMenu(): void {
    this.error.set('');
    this.expanded.update((expanded) => !expanded);
  }

  protected closeMenu(): void {
    this.expanded.set(false);
    this.error.set('');
  }

  protected isDashboardActive(): boolean {
    return this.currentUrl() === '/dashboard';
  }

  protected isBookingsActive(): boolean {
    return this.currentUrl() === '/bookings';
  }

  protected isListingsActive(): boolean {
    return this.currentUrl() === '/dashboard?view=listings';
  }

  protected isProfileActive(): boolean {
    return this.currentUrl() === '/profile';
  }

  protected async signOut(): Promise<void> {
    if (this.signingOut()) return;
    this.signingOut.set(true);
    this.error.set('');
    try {
      await firstValueFrom(this.api.logout());
      await this.router.navigateByUrl('/');
      this.closeMenu();
    } catch (error) {
      console.error('Unable to sign out the user.', error);
      this.error.set(this.language.copy().userSignOutError);
    } finally {
      this.signingOut.set(false);
    }
  }
}
