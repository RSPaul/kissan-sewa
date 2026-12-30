import { Component, EventEmitter, Input, Output, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, catchError, distinctUntilChanged, of, switchMap, tap, timer } from 'rxjs';
import { AddressSuggestion, GeocodingService } from '../../core/api/geocoding.service';
import { LanguageService } from '../language';

@Component({
  selector: 'app-address-autocomplete',
  imports: [FormsModule],
  templateUrl: './address-autocomplete.html',
  styleUrl: './address-autocomplete.scss',
})
export class AddressAutocomplete {
  @Input() label = '';
  @Input() placeholder = '';
  @Output() readonly inputChanged = new EventEmitter<string>();
  @Output() readonly selected = new EventEmitter<AddressSuggestion>();

  protected readonly language = inject(LanguageService);
  protected readonly query = signal('');
  protected readonly suggestions = signal<AddressSuggestion[]>([]);
  protected readonly loading = signal(false);
  protected readonly error = signal(false);
  protected readonly selectionMade = signal(false);
  private readonly geocoding = inject(GeocodingService);
  private readonly queries = new Subject<string>();

  constructor() {
    this.queries
      .pipe(
        distinctUntilChanged(),
        switchMap((query) => {
          if (query.length < 3) return of([]);
          return timer(400).pipe(
            tap(() => {
              this.loading.set(true);
              this.error.set(false);
            }),
            switchMap(() => this.geocoding.searchAddresses(query)),
            catchError((error: unknown) => {
              console.error('Unable to search map address suggestions.', error);
              this.error.set(true);
              return of([]);
            }),
            tap(() => this.loading.set(false)),
          );
        }),
        takeUntilDestroyed(),
      )
      .subscribe((suggestions) => this.suggestions.set(suggestions));
  }

  protected updateQuery(value: string): void {
    this.query.set(value);
    this.selectionMade.set(false);
    this.inputChanged.emit(value);
    this.suggestions.set([]);
    this.error.set(false);
    this.loading.set(value.trim().length >= 3);
    this.queries.next(value.trim());
  }

  protected choose(suggestion: AddressSuggestion): void {
    this.query.set(suggestion.label);
    this.suggestions.set([]);
    this.loading.set(false);
    this.error.set(false);
    this.selectionMade.set(true);
    this.selected.emit(suggestion);
  }

  clear(): void {
    this.query.set('');
    this.suggestions.set([]);
    this.loading.set(false);
    this.error.set(false);
    this.selectionMade.set(false);
    this.inputChanged.emit('');
    this.queries.next('');
  }
}
