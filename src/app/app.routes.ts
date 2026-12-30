import { Routes } from '@angular/router';
import { applicationAvailabilityGuard } from './core/api/application-availability.guard';

export const routes: Routes = [
  {
    path: '',
    canActivate: [applicationAvailabilityGuard],
    loadComponent: () =>
      import('./features/welcome/welcome/welcome').then((module) => module.Welcome),
  },
  {
    path: 'maintenance',
    loadComponent: () =>
      import('./features/maintenance/maintenance').then((module) => module.Maintenance),
  },
  {
    path: 'signup',
    canActivate: [applicationAvailabilityGuard],
    loadComponent: () => import('./features/auth/signup/signup').then((module) => module.Signup),
  },
  {
    path: 'login',
    canActivate: [applicationAvailabilityGuard],
    loadComponent: () => import('./features/auth/login/login').then((module) => module.Login),
  },
  {
    path: 'admin/login',
    loadComponent: () =>
      import('./features/admin/admin-login/admin-login').then((module) => module.AdminLogin),
  },
  {
    path: 'admin/reviews',
    loadComponent: () =>
      import('./features/admin/admin-review-queue/admin-review-queue').then(
        (module) => module.AdminReviewQueue,
      ),
  },
  {
    path: 'admin/approved',
    loadComponent: () =>
      import('./features/admin/admin-approved-listings/admin-approved-listings').then(
        (module) => module.AdminApprovedListings,
      ),
  },
  {
    path: 'admin/users',
    loadComponent: () =>
      import('./features/admin/admin-users/admin-users').then((module) => module.AdminUsers),
  },
  {
    path: 'admin/settings',
    loadComponent: () =>
      import('./features/admin/admin-settings/admin-settings').then(
        (module) => module.AdminSettings,
      ),
  },
  {
    path: 'auth/verify',
    canActivate: [applicationAvailabilityGuard],
    loadComponent: () =>
      import('./features/auth/otp-verification/otp-verification').then(
        (module) => module.OtpVerification,
      ),
  },
  {
    path: 'auth/profile',
    canActivate: [applicationAvailabilityGuard],
    loadComponent: () =>
      import('./features/auth/profile-setup/profile-setup').then(
        (module) => module.ProfileSetup,
      ),
  },
  {
    path: 'auth/success',
    canActivate: [applicationAvailabilityGuard],
    loadComponent: () =>
      import('./features/auth/auth-success/auth-success').then((module) => module.AuthSuccess),
  },
  {
    path: 'dashboard',
    canActivate: [applicationAvailabilityGuard],
    loadComponent: () =>
      import('./features/marketplace/dashboard/dashboard').then((module) => module.Dashboard),
  },
  {
    path: 'profile',
    canActivate: [applicationAvailabilityGuard],
    loadComponent: () =>
      import('./features/marketplace/profile/profile').then((module) => module.Profile),
  },
  {
    path: 'bookings',
    canActivate: [applicationAvailabilityGuard],
    loadComponent: () =>
      import('./features/marketplace/bookings/bookings').then((module) => module.Bookings),
  },
  {
    path: 'listings/new',
    canActivate: [applicationAvailabilityGuard],
    loadComponent: () =>
      import('./features/listings/equipment-listing/equipment-listing').then(
        (module) => module.EquipmentListingForm,
      ),
  },
  {
    path: 'listings/:listingId/location',
    canActivate: [applicationAvailabilityGuard],
    loadComponent: () =>
      import('./features/marketplace/listing-location/listing-location').then(
        (module) => module.ListingLocation,
      ),
  },
  {
    path: 'hire',
    canActivate: [applicationAvailabilityGuard],
    loadComponent: () =>
      import('./features/marketplace/hire-equipment/hire-equipment').then(
        (module) => module.HireEquipment,
      ),
  },
  { path: '**', redirectTo: '' },
];
