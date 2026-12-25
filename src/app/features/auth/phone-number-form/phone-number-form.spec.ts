import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { PhoneNumberForm } from './phone-number-form';

describe('PhoneNumberForm', () => {
  it('should emit any 10-digit number', async () => {
    await TestBed.configureTestingModule({
      imports: [PhoneNumberForm],
    }).compileComponents();
    const fixture = TestBed.createComponent(PhoneNumberForm);
    const emitted = spyOn(fixture.componentInstance.phoneSubmitted, 'emit');
    fixture.detectChanges();

    fixture.debugElement
      .query(By.css('#mobile-number'))
      .triggerEventHandler('ngModelChange', '0000000000');
    fixture.detectChanges();
    (fixture.nativeElement.querySelector('button[type="submit"]') as HTMLButtonElement).click();

    expect(emitted).toHaveBeenCalledOnceWith('0000000000');
  });
});
