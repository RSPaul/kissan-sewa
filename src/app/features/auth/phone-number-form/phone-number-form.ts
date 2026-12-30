import { Component, EventEmitter, Output, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LanguageService } from '../../../shared/language';
import { TractorSubmitDirective } from '../../../shared/tractor-submit/tractor-submit.directive';

@Component({
  selector: 'app-phone-number-form',
  imports: [FormsModule, TractorSubmitDirective],
  templateUrl: './phone-number-form.html',
  styleUrl: './phone-number-form.scss',
})
export class PhoneNumberForm {
  @Output() readonly phoneSubmitted = new EventEmitter<string>();

  protected readonly language = inject(LanguageService);
  protected readonly phoneNumber = signal('');
  protected readonly canContinue = computed(() => /^\d{10}$/.test(this.phoneNumber()));

  protected updatePhoneNumber(value: string): void {
    this.phoneNumber.set(value.replace(/\D/g, '').slice(0, 10));
  }

  protected submit(): void {
    if (this.canContinue()) {
      this.phoneSubmitted.emit(this.phoneNumber());
    }
  }
}
