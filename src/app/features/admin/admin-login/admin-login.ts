import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { MarketplaceApiService } from '../../../core/api/marketplace-api.service';
import { AuthLayout } from '../../../shared/auth-layout/auth-layout';
import { LanguageService } from '../../../shared/language';
import { TractorSubmitDirective } from '../../../shared/tractor-submit/tractor-submit.directive';

@Component({
  selector: 'app-admin-login',
  imports: [AuthLayout, FormsModule, RouterLink, TractorSubmitDirective],
  templateUrl: './admin-login.html',
  styleUrl: './admin-login.scss',
})
export class AdminLogin {
  protected readonly language = inject(LanguageService);
  protected readonly email = signal('');
  protected readonly password = signal('');
  protected readonly error = signal('');
  protected readonly isSigningIn = signal(false);
  private readonly api = inject(MarketplaceApiService);
  private readonly router = inject(Router);

  protected async signIn(): Promise<void> {
    if (this.isSigningIn()) return;

    this.isSigningIn.set(true);
    this.error.set('');
    try {
      await firstValueFrom(this.api.adminLogin(this.email().trim(), this.password()));
      await this.router.navigateByUrl('/admin/reviews');
    } catch (error) {
      console.error('Unable to sign in as administrator.', error);
      this.error.set(this.language.copy().adminLoginError);
    } finally {
      this.isSigningIn.set(false);
    }
  }
}
