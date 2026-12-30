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
  selector: 'app-profile-setup',
  imports: [AuthLayout, FormsModule, TractorSubmitDirective],
  templateUrl: './profile-setup.html',
  styleUrl: './profile-setup.scss',
})
export class ProfileSetup {
  protected readonly language = inject(LanguageService);
  protected readonly name = signal('');
  protected readonly village = signal('');
  protected readonly error = signal('');
  protected readonly isSaving = signal(false);
  protected readonly canFinish = computed(
    () => this.name().trim().length > 0 && this.village().trim().length > 0,
  );
  private readonly authFlow = inject(AuthFlowService);
  private readonly api = inject(MarketplaceApiService);
  private readonly router = inject(Router);

  protected updateName(value: string): void {
    this.name.set(value);
    this.error.set('');
  }

  protected updateVillage(value: string): void {
    this.village.set(value);
    this.error.set('');
  }

  protected async finish(): Promise<void> {
    if (!this.canFinish()) {
      this.error.set(this.language.copy().profileError);
      return;
    }

    this.isSaving.set(true);
    try {
      const name = this.name().trim();
      const village = this.village().trim();
      await firstValueFrom(
        this.api.updateProfile({
          fullName: name,
          village,
          preferredLanguage: this.language.selectedLanguage(),
        }),
      );
      this.authFlow.name.set(name);
      this.authFlow.village.set(village);
      await this.router.navigateByUrl('/auth/success');
    } catch (error) {
      console.error('Unable to save the profile through the API.', error);
      this.error.set(this.language.copy().apiUnavailable);
    } finally {
      this.isSaving.set(false);
    }
  }
}
