import {
  booleanAttribute,
  Directive,
  ElementRef,
  HostBinding,
  HostListener,
  inject,
  Input,
  OnDestroy,
  Renderer2,
} from '@angular/core';

@Directive({
  selector: 'button[appTractorSubmit]',
  standalone: true,
})
export class TractorSubmitDirective implements OnDestroy {
  private readonly button = inject(ElementRef<HTMLButtonElement>).nativeElement;
  private readonly renderer = inject(Renderer2);
  private isProcessing = false;
  private clickAnimation = false;
  private clickTimer?: ReturnType<typeof setTimeout>;

  @Input({ transform: booleanAttribute })
  set appTractorSubmit(value: boolean) {
    this.isProcessing = value;
    if (value) {
      this.clickAnimation = false;
      this.clearClickTimer();
    }
  }

  @HostBinding('class.tractor-submit-active')
  protected get isActive(): boolean {
    return this.isProcessing || this.clickAnimation;
  }

  @HostBinding('attr.aria-busy')
  protected get ariaBusy(): string | null {
    return this.isProcessing ? 'true' : null;
  }

  constructor() {
    const track = this.renderer.createElement('span');
    this.renderer.addClass(track, 'tractor-submit-track');
    this.renderer.setAttribute(track, 'aria-hidden', 'true');

    const tractor = this.renderer.createElement('img');
    this.renderer.addClass(tractor, 'tractor-submit-tractor');
    this.renderer.setAttribute(tractor, 'src', '/icons/tractor-running.gif');
    this.renderer.setAttribute(tractor, 'alt', '');

    this.renderer.appendChild(track, tractor);
    this.renderer.appendChild(this.button, track);
    this.renderer.addClass(this.button, 'tractor-submit');
  }

  @HostListener('click')
  protected startClickAnimation(): void {
    if (this.isProcessing) return;
    this.clickAnimation = true;
    this.clearClickTimer();
    this.clickTimer = setTimeout(() => {
      this.clickAnimation = false;
      this.clickTimer = undefined;
    }, 1_100);
  }

  ngOnDestroy(): void {
    this.clearClickTimer();
  }

  private clearClickTimer(): void {
    if (this.clickTimer === undefined) return;
    clearTimeout(this.clickTimer);
    this.clickTimer = undefined;
  }
}
