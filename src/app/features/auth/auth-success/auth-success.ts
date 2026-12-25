import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthLayout } from '../../../shared/auth-layout/auth-layout';
import { LanguageService } from '../../../shared/language';
import { AuthFlowService } from '../auth-flow';

@Component({
  selector: 'app-auth-success',
  imports: [AuthLayout],
  templateUrl: './auth-success.html',
  styleUrl: './auth-success.scss',
})
export class AuthSuccess {
  protected readonly language = inject(LanguageService);
  protected readonly authFlow = inject(AuthFlowService);
  private readonly router = inject(Router);

  protected continueToMarketplace(): void {
    void this.router.navigateByUrl('/dashboard');
  }
}
