import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { IonContent } from '@ionic/angular/standalone';
import { AppHeader } from './shared/app-header/app-header';
import { LanguageService } from './shared/language';

@Component({
  selector: 'app-root',
  imports: [IonContent, AppHeader, RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  protected readonly language = inject(LanguageService);
}
