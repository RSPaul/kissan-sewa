import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import {
  AdminSettings as AdminSettingsData,
  EquipmentTypeCommission,
  MarketplaceApiService,
} from '../../../core/api/marketplace-api.service';
import { AdminMenu } from '../../../shared/admin-menu/admin-menu';
import { LanguageService } from '../../../shared/language';
import { TractorSubmitDirective } from '../../../shared/tractor-submit/tractor-submit.directive';

@Component({
  selector: 'app-admin-settings',
  imports: [AdminMenu, RouterLink, TractorSubmitDirective],
  templateUrl: './admin-settings.html',
  styleUrl: './admin-settings.scss',
})
export class AdminSettings implements OnInit {
  protected readonly language = inject(LanguageService);
  protected readonly settings = signal<AdminSettingsData | null>(null);
  protected readonly commissionDrafts = signal<Record<string, string>>({});
  protected readonly loading = signal(true);
  protected readonly error = signal('');
  protected readonly loginRequired = signal(false);
  protected readonly savingAvailability = signal(false);
  protected readonly savingEquipmentType = signal('');
  private readonly api = inject(MarketplaceApiService);

  ngOnInit(): void {
    this.loadSettings();
  }

  protected loadSettings(): void {
    this.loading.set(true);
    this.error.set('');
    this.loginRequired.set(false);
    this.api.getAdminSettings().subscribe({
      next: (settings) => {
        this.settings.set(settings);
        this.commissionDrafts.set(
          Object.fromEntries(
            settings.commissions.map((commission) => [
              commission.equipmentType,
              commission.percentage === null ? '' : String(commission.percentage),
            ]),
          ),
        );
        this.loading.set(false);
      },
      error: (error: unknown) => {
        console.error('Unable to load administrator settings.', error);
        this.loginRequired.set(error instanceof HttpErrorResponse && error.status === 401);
        this.error.set(this.language.copy().adminSettingsLoadError);
        this.loading.set(false);
      },
    });
  }

  protected updateCommissionDraft(equipmentType: string, event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.commissionDrafts.update((drafts) => ({ ...drafts, [equipmentType]: value }));
  }

  protected async saveCommission(commission: EquipmentTypeCommission): Promise<void> {
    const rawValue = this.commissionDrafts()[commission.equipmentType] ?? '';
    const percentage = Number(rawValue);
    if (rawValue.trim() === '' || !Number.isFinite(percentage) || percentage < 0 || percentage > 100) {
      this.error.set(this.language.copy().adminCommissionValidation);
      return;
    }

    this.error.set('');
    this.savingEquipmentType.set(commission.equipmentType);
    try {
      await firstValueFrom(
        this.api.updateEquipmentTypeCommission(commission.equipmentType, percentage),
      );
      this.loadSettings();
    } catch (error) {
      console.error('Unable to save equipment commission.', error);
      this.error.set(this.language.copy().adminSettingsSaveError);
    } finally {
      this.savingEquipmentType.set('');
    }
  }

  protected async toggleApplicationAvailability(): Promise<void> {
    const settings = this.settings();
    if (!settings || this.savingAvailability()) return;

    this.error.set('');
    this.savingAvailability.set(true);
    try {
      await firstValueFrom(this.api.updateApplicationAvailability(!settings.online));
      this.loadSettings();
    } catch (error) {
      console.error('Unable to update application availability.', error);
      this.error.set(this.language.copy().adminSettingsSaveError);
    } finally {
      this.savingAvailability.set(false);
    }
  }
}
