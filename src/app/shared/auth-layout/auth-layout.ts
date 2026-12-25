import { Component, Input, ViewEncapsulation, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageService } from '../language';

@Component({
  selector: 'app-auth-layout',
  imports: [RouterLink],
  templateUrl: './auth-layout.html',
  styleUrl: './auth-layout.scss',
  encapsulation: ViewEncapsulation.None,
})
export class AuthLayout {
  @Input() backUrl = '/';

  protected readonly language = inject(LanguageService);
}
