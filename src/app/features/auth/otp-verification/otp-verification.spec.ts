import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Router, provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { MarketplaceApiService } from '../../../core/api/marketplace-api.service';
import { AuthFlowService } from '../auth-flow';
import { OtpVerification } from './otp-verification';

describe('OtpVerification', () => {
  it('sends a returning user directly to the dashboard after login', async () => {
    await TestBed.configureTestingModule({
      imports: [OtpVerification],
      providers: [
        provideRouter([]),
        {
          provide: MarketplaceApiService,
          useValue: { demoSession: () => of({ id: 'demo-user' }) },
        },
      ],
    }).compileComponents();
    const authFlow = TestBed.inject(AuthFlowService);
    authFlow.begin('login', '0000000000');
    const router = TestBed.inject(Router);
    const navigate = spyOn(router, 'navigateByUrl').and.returnValue(Promise.resolve(true));
    const fixture = TestBed.createComponent(OtpVerification);
    fixture.detectChanges();

    fixture.debugElement.query(By.css('#otp-code')).triggerEventHandler('ngModelChange', '000000');
    fixture.detectChanges();
    (fixture.nativeElement.querySelector('button[type="submit"]') as HTMLButtonElement).click();
    await fixture.whenStable();

    expect(navigate).toHaveBeenCalledOnceWith('/dashboard');
  });
});
