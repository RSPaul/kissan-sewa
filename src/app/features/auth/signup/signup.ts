import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthFlowService } from '../auth-flow';
import { PhoneNumberForm } from '../phone-number-form/phone-number-form';
import { AuthLayout } from '../../../shared/auth-layout/auth-layout';
import { LanguageService } from '../../../shared/language';

@Component({
  selector: 'app-signup',
  imports: [AuthLayout, PhoneNumberForm, RouterLink],
  templateUrl: './signup.html',
  styleUrl: './signup.scss',
})
export class Signup {
  protected readonly language = inject(LanguageService);
  private readonly authFlow = inject(AuthFlowService);
  private readonly router = inject(Router);

  protected continueWithPhone(phoneNumber: string): void {
    this.authFlow.begin('signup', phoneNumber);
    void this.router.navigateByUrl('/auth/verify');
  }
}
