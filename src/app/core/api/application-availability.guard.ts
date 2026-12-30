import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { MarketplaceApiService } from './marketplace-api.service';

export const applicationAvailabilityGuard: CanActivateFn = () => {
  const api = inject(MarketplaceApiService);
  const router = inject(Router);

  return api.applicationStatus().pipe(
    map(({ online }) => (online ? true : router.parseUrl('/maintenance'))),
    catchError((error: unknown) => {
      console.error('Unable to check application availability.', error);
      return of(router.parseUrl('/maintenance'));
    }),
  );
};
