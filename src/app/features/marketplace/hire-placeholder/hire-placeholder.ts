import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageService } from '../../../shared/language';

@Component({
  selector: 'app-hire-placeholder',
  imports: [RouterLink],
  templateUrl: './hire-placeholder.html',
  styleUrl: './hire-placeholder.scss',
})
export class HirePlaceholder {
  protected readonly language = inject(LanguageService);
}
