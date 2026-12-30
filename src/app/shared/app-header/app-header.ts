import { Component, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';
import { LanguageService } from '../language';
import { UserMenu } from '../user-menu/user-menu';

@Component({
  selector: 'app-header',
  imports: [RouterLink, UserMenu],
  templateUrl: './app-header.html',
  styleUrl: './app-header.scss',
})
export class AppHeader {
  protected readonly language = inject(LanguageService);
  private readonly router = inject(Router);
  protected readonly showUserMenu = signal(this.hasUserMenuRoute(this.router.url));

  constructor() {
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(),
      )
      .subscribe((event) => this.showUserMenu.set(this.hasUserMenuRoute(event.urlAfterRedirects)));
  }

  protected changeLanguage(event: Event): void {
    this.language.setLanguage((event.target as HTMLSelectElement).value);
  }

  private hasUserMenuRoute(url: string): boolean {
    const path = url.split(/[?#]/, 1)[0];
    return ['/dashboard', '/profile', '/bookings', '/hire', '/listings/new'].includes(path);
  }
}
