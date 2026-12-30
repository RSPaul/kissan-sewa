import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageService } from '../../../shared/language';

@Component({
  selector: 'app-bookings',
  imports: [RouterLink],
  templateUrl: './bookings.html',
  styleUrl: './bookings.scss',
})
export class Bookings {
  protected readonly language = inject(LanguageService);
}
