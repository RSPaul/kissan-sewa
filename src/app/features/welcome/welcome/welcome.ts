import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthFlowService } from '../../auth/auth-flow';
import { AuthMode, LanguageService } from '../../../shared/language';

type LegalNotice = 'terms' | 'privacy';

@Component({
  selector: 'app-welcome',
  imports: [RouterLink],
  templateUrl: './welcome.html',
  styleUrl: './welcome.scss',
})
export class Welcome {
  protected readonly language = inject(LanguageService);
  protected readonly toastOpen = signal(false);
  protected readonly toastMessage = signal('');
  private readonly authFlow = inject(AuthFlowService);
  private readonly router = inject(Router);
  private toastTimer: ReturnType<typeof setTimeout> | null = null;

  protected beginAuth(mode: AuthMode): void {
    this.authFlow.begin(mode);
    void this.router.navigateByUrl(mode === 'signup' ? '/signup' : '/login');
  }

  protected showLegalNotice(notice: LegalNotice): void {
    if (this.toastTimer) {
      clearTimeout(this.toastTimer);
    }

    this.toastMessage.set(
      notice === 'terms' ? this.language.copy().termsNotice : this.language.copy().privacyNotice,
    );
    this.toastOpen.set(true);
    this.toastTimer = setTimeout(() => {
      this.toastOpen.set(false);
      this.toastTimer = null;
    }, 2600);
  }
}
