import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { MarketplaceApiService } from '../../../core/api/marketplace-api.service';
import { AuthLayout } from '../../../shared/auth-layout/auth-layout';
import { LanguageService } from '../../../shared/language';
import { TractorSubmitDirective } from '../../../shared/tractor-submit/tractor-submit.directive';
import { AuthFlowService } from '../auth-flow';

@Component({
  selector: 'app-otp-verification',
  imports: [AuthLayout, FormsModule, TractorSubmitDirective],
  templateUrl: './otp-verification.html',
  styleUrl: './otp-verification.scss',
})
export class OtpVerification {
  protected readonly language = inject(LanguageService);
  protected readonly otp = signal('');
  protected readonly error = signal('');
  protected readonly isVerifying = signal(false);
  protected readonly canVerify = computed(() => /^\d{6}$/.test(this.otp()));
  protected readonly backUrl = computed(() =>
    this.authFlow.mode() === 'signup' ? '/signup' : '/login',
  );
  protected readonly authFlow = inject(AuthFlowService);
  private readonly api = inject(MarketplaceApiService);
  private readonly router = inject(Router);

  protected setOtp(value: string): void {
    this.otp.set(value.replace(/\D/g, '').slice(0, 6));
    this.error.set('');
  }

  protected async verify(): Promise<void> {
    if (!this.canVerify()) {
      this.error.set(this.language.copy().otpError);
      return;
    }

    this.isVerifying.set(true);
    try {
      await firstValueFrom(this.api.demoSession(this.authFlow.phoneNumber()));
      this.authFlow.otp.set(this.otp());
      const nextRoute = this.authFlow.mode() === 'signup' ? '/auth/profile' : '/dashboard';
      await this.router.navigateByUrl(nextRoute);
    } catch (error) {
      console.error('Unable to create the demo sign-in session.', error);
      this.error.set(this.language.copy().apiUnavailable);
    } finally {
      this.isVerifying.set(false);
    }
  }
}
