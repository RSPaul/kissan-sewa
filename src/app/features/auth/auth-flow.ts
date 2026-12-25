import { Injectable, signal } from '@angular/core';
import { AuthMode } from '../../shared/language';

@Injectable({ providedIn: 'root' })
export class AuthFlowService {
  readonly mode = signal<AuthMode>('signup');
  readonly phoneNumber = signal('');
  readonly otp = signal('');
  readonly name = signal('');
  readonly village = signal('');

  begin(mode: AuthMode, phoneNumber = ''): void {
    this.mode.set(mode);
    this.phoneNumber.set(phoneNumber);
    this.otp.set('');
    this.name.set('');
    this.village.set('');
  }

  reset(): void {
    this.begin('signup');
  }
}
