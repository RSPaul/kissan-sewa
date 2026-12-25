import { TestBed } from '@angular/core/testing';

import { LanguageService } from './language';

describe('LanguageService', () => {
  let service: LanguageService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LanguageService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should start in Punjabi and switch the shared copy', () => {
    expect(service.copy().title).toBe('ਆਪਣੇ ਨੇੜੇ ਖੇਤੀ ਦੇ ਸੰਦ ਲੱਭੋ');

    service.setLanguage('en');

    expect(service.copy().title).toBe('Find farm equipment near you');
  });
});
