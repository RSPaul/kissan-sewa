import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, NavigationEnd } from '@angular/router';
import { filter, firstValueFrom } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MarketplaceApiService } from '../../core/api/marketplace-api.service';
import { LanguageService } from '../language';

@Component({
  selector: 'app-admin-menu',
  imports: [RouterLink],
  templateUrl: './admin-menu.html',
  styleUrl: './admin-menu.scss',
})
export class AdminMenu {
  protected readonly language = inject(LanguageService);
  protected readonly signingOut = signal(false);
  protected readonly error = signal('');
  private readonly api = inject(MarketplaceApiService);
  private readonly router = inject(Router);
  private readonly currentPath = signal(this.router.url);

  constructor() {
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe((event) => this.currentPath.set(event.urlAfterRedirects));
  }

  protected isListingsActive(): boolean {
    const path = this.currentPath();
    return path.startsWith('/admin/reviews') || path.startsWith('/admin/approved');
  }

  protected async signOut(): Promise<void> {
    if (this.signingOut()) return;
    this.signingOut.set(true);
    this.error.set('');
    try {
      await firstValueFrom(this.api.logout());
      await this.router.navigateByUrl('/admin/login');
    } catch (error) {
      console.error('Unable to sign out administrator.', error);
      this.error.set(this.language.copy().adminMenuSignOutError);
    } finally {
      this.signingOut.set(false);
    }
  }
}
