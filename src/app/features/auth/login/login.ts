import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthLayout } from '../../../shared/auth-layout/auth-layout';
import { LanguageService } from '../../../shared/language';
import { AuthFlowService } from '../auth-flow';
import { PhoneNumberForm } from '../phone-number-form/phone-number-form';

@Component({
  selector: 'app-login',
  imports: [AuthLayout, PhoneNumberForm, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  protected readonly language = inject(LanguageService);
  private readonly authFlow = inject(AuthFlowService);
  private readonly router = inject(Router);

  protected continueWithPhone(phoneNumber: string): void {
    this.authFlow.begin('login', phoneNumber);
    void this.router.navigateByUrl('/auth/verify');
  }
}
