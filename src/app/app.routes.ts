import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./features/welcome/welcome/welcome').then((module) => module.Welcome),
  },
  {
    path: 'signup',
    loadComponent: () => import('./features/auth/signup/signup').then((module) => module.Signup),
  },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login').then((module) => module.Login),
  },
  {
    path: 'auth/verify',
    loadComponent: () =>
      import('./features/auth/otp-verification/otp-verification').then(
        (module) => module.OtpVerification,
      ),
  },
  {
    path: 'auth/profile',
    loadComponent: () =>
      import('./features/auth/profile-setup/profile-setup').then(
        (module) => module.ProfileSetup,
      ),
  },
  {
    path: 'auth/success',
    loadComponent: () =>
      import('./features/auth/auth-success/auth-success').then((module) => module.AuthSuccess),
  },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./features/marketplace/dashboard/dashboard').then((module) => module.Dashboard),
  },
  {
    path: 'listings/new',
    loadComponent: () =>
      import('./features/listings/equipment-listing/equipment-listing').then(
        (module) => module.EquipmentListingForm,
      ),
  },
  {
    path: 'hire',
    loadComponent: () =>
      import('./features/marketplace/hire-placeholder/hire-placeholder').then(
        (module) => module.HirePlaceholder,
      ),
  },
  { path: '**', redirectTo: '' },
];
