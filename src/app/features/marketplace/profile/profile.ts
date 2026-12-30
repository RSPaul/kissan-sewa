import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { MarketplaceApiService, ApiUser } from '../../../core/api/marketplace-api.service';
import { LanguageService } from '../../../shared/language';
import { TractorSubmitDirective } from '../../../shared/tractor-submit/tractor-submit.directive';

@Component({
  selector: 'app-profile',
  imports: [RouterLink, TractorSubmitDirective],
  templateUrl: './profile.html',
  styleUrl: './profile.scss',
})
export class Profile implements OnInit {
  protected readonly language = inject(LanguageService);
  protected readonly user = signal<ApiUser | null>(null);
  protected readonly nameDraft = signal('');
  protected readonly loading = signal(true);
  protected readonly loadError = signal('');
  protected readonly nameError = signal('');
  protected readonly saved = signal(false);
  protected readonly saving = signal(false);
  private readonly api = inject(MarketplaceApiService);
  private readonly router = inject(Router);

  ngOnInit(): void {
    this.loadProfile();
  }

  protected loadProfile(): void {
    this.loading.set(true);
    this.loadError.set('');
    this.api.currentUser().subscribe({
      next: (user) => {
        this.user.set(user);
        this.nameDraft.set(user.fullName ?? '');
        this.loading.set(false);
      },
      error: (error: unknown) => {
        console.error('Unable to load the signed-in user profile.', error);
        this.loading.set(false);
        if (error instanceof HttpErrorResponse && error.status === 401) {
          void this.router.navigateByUrl('/login');
          return;
        }
        this.loadError.set(this.language.copy().userProfileLoadError);
      },
    });
  }

  protected updateNameDraft(event: Event): void {
    this.nameDraft.set((event.target as HTMLInputElement).value);
    this.nameError.set('');
    this.saved.set(false);
  }

  protected async saveProfile(): Promise<void> {
    const fullName = this.nameDraft().trim();
    if (!fullName) {
      this.nameError.set(this.language.copy().userNameRequired);
      this.saved.set(false);
      return;
    }

    this.saving.set(true);
    this.nameError.set('');
    this.saved.set(false);
    try {
      const user = await firstValueFrom(this.api.updateUserName(fullName));
      this.user.set(user);
      this.nameDraft.set(user.fullName ?? fullName);
      this.saved.set(true);
    } catch (error) {
      console.error('Unable to update the signed-in user profile.', error);
      this.nameError.set(this.language.copy().userNameUpdateError);
    } finally {
      this.saving.set(false);
    }
  }
}
