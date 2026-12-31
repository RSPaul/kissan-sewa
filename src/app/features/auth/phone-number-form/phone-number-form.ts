import { Component, EventEmitter, OnDestroy, Output, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LanguageService } from '../../../shared/language';
import { TractorSubmitDirective } from '../../../shared/tractor-submit/tractor-submit.directive';

@Component({
  selector: 'app-phone-number-form',
  imports: [FormsModule, TractorSubmitDirective],
  templateUrl: './phone-number-form.html',
  styleUrl: './phone-number-form.scss',
})
export class PhoneNumberForm implements OnDestroy {
  @Output() readonly phoneSubmitted = new EventEmitter<string>();

  protected readonly language = inject(LanguageService);
  protected readonly phoneNumber = signal('');
  protected readonly isSubmitting = signal(false);
  protected readonly canContinue = computed(() => /^\d{10}$/.test(this.phoneNumber()));
  private submitTimer?: ReturnType<typeof setTimeout>;

  protected updatePhoneNumber(value: string): void {
    this.phoneNumber.set(value.replace(/\D/g, '').slice(0, 10));
  }

  protected submit(): void {
    if (!this.canContinue() || this.isSubmitting()) return;

    this.isSubmitting.set(true);
    this.submitTimer = setTimeout(() => {
      this.submitTimer = undefined;
      this.phoneSubmitted.emit(this.phoneNumber());
    }, 1_100);
  }

  ngOnDestroy(): void {
    if (this.submitTimer !== undefined) clearTimeout(this.submitTimer);
  }
}
