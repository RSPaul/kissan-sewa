import { Component } from '@angular/core';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { TractorSubmitDirective } from './tractor-submit.directive';

beforeEach(async () => {
  await TestBed.configureTestingModule({ imports: [SubmitButtonHost] }).compileComponents();
});

@Component({
  imports: [TractorSubmitDirective],
  template: '<button type="submit" [appTractorSubmit]="busy">Submit</button>',
})
class SubmitButtonHost {
  busy = false;
}

describe('TractorSubmitDirective', () => {
  it('starts on click and stops after the brief submit transition', fakeAsync(() => {
    const fixture = TestBed.createComponent(SubmitButtonHost);
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    expect(button.classList.contains('tractor-submit-active')).toBeFalse();
    const tractor = button.querySelector('.tractor-submit-track .tractor-submit-tractor');
    expect(tractor?.getAttribute('src')).toBe('/icons/tractor-running.gif');
    button.click();
    fixture.detectChanges();
    expect(button.classList.contains('tractor-submit-active')).toBeTrue();

    tick(700);
    fixture.detectChanges();
    expect(button.classList.contains('tractor-submit-active')).toBeTrue();

    tick(400);
    fixture.detectChanges();
    expect(button.classList.contains('tractor-submit-active')).toBeFalse();
  }));

  it('keeps the animation active for as long as processing is active', fakeAsync(() => {
    const fixture = TestBed.createComponent(SubmitButtonHost);
    fixture.componentInstance.busy = true;
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector('button') as HTMLButtonElement;
    expect(button.getAttribute('aria-busy')).toBe('true');
    expect(button.classList.contains('tractor-submit-active')).toBeTrue();

    tick(700);
    fixture.detectChanges();
    expect(button.classList.contains('tractor-submit-active')).toBeTrue();

    fixture.componentInstance.busy = false;
    fixture.detectChanges();
    expect(button.getAttribute('aria-busy')).toBeNull();
    expect(button.classList.contains('tractor-submit-active')).toBeFalse();
  }));
});
