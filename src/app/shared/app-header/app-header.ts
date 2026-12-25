import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageService } from '../language';

@Component({
  selector: 'app-header',
  imports: [RouterLink],
  templateUrl: './app-header.html',
  styleUrl: './app-header.scss',
})
export class AppHeader {
  protected readonly language = inject(LanguageService);

  protected changeLanguage(event: Event): void {
    this.language.setLanguage((event.target as HTMLSelectElement).value);
  }
}
