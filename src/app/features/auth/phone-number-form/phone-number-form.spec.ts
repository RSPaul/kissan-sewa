import { fakeAsync, TestBed, tick, waitForAsync } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { PhoneNumberForm } from './phone-number-form';

beforeEach(
  waitForAsync(() =>
    TestBed.configureTestingModule({
      imports: [PhoneNumberForm],
    }).compileComponents(),
  ),
);

describe('PhoneNumberForm', () => {
  it('shows the tractor pass before emitting a valid phone number', fakeAsync(() => {
    const fixture = TestBed.createComponent(PhoneNumberForm);
    const emitted = spyOn(fixture.componentInstance.phoneSubmitted, 'emit');
    fixture.detectChanges();

    fixture.debugElement
      .query(By.css('#mobile-number'))
      .triggerEventHandler('ngModelChange', '0000000000');
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector('button[type="submit"]') as HTMLButtonElement;
    button.click();
    fixture.detectChanges();

    expect(button.disabled).toBeTrue();
    expect(button.classList.contains('tractor-submit-active')).toBeTrue();
    expect(emitted).not.toHaveBeenCalled();

    tick(1_100);
    expect(emitted).toHaveBeenCalledOnceWith('0000000000');
  }));
});
