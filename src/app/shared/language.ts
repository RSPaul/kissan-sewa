import { Injectable, computed, signal } from '@angular/core';

export type LanguageCode = 'pa' | 'hi' | 'en';
export type AuthMode = 'signup' | 'login';

export interface AppCopy {
  brandLabel: string;
  languageLabel: string;
  eyebrow: string;
  title: string;
  description: string;
  nearby: string;
  trusted: string;
  clearPricing: string;
  benefitsLabel: string;
  getStartedLabel: string;
  illustrationDescription: string;
  artCaption: string;
  login: string;
  adminLogin: string;
  adminLoginTitle: string;
  adminLoginSubtitle: string;
  adminEmailLabel: string;
  adminPasswordLabel: string;
  adminSignIn: string;
  adminLoginError: string;
  adminSignOut: string;
  adminMenuLabel: string;
  adminMenuListings: string;
  adminMenuUsers: string;
  adminMenuSettings: string;
  adminMenuSignOutError: string;
  adminUsersTitle: string;
  adminUsersSubtitle: string;
  adminUsersEmpty: string;
  adminUsersLoadError: string;
  adminUsersAccessDenied: string;
  adminUserNoName: string;
  adminUserVerification: string;
  adminUserJoined: string;
  userStatusActive: string;
  userStatusSuspended: string;
  userStatusClosed: string;
  userVerificationUnverified: string;
  userVerificationPending: string;
  userVerificationVerified: string;
  userVerificationRejected: string;
  adminSettingsTitle: string;
  adminSettingsSubtitle: string;
  adminSettingsLoadError: string;
  adminSettingsSaveError: string;
  adminAvailabilityTitle: string;
  adminAvailabilityDescription: string;
  adminApplicationOnline: string;
  adminApplicationOffline: string;
  adminOfflineNotice: string;
  adminSetOnline: string;
  adminSetOffline: string;
  adminCommissionTitle: string;
  adminCommissionDescription: string;
  adminCommissionUnit: string;
  adminCommissionPercent: string;
  adminSaveCommission: string;
  adminCommissionEmpty: string;
  adminCommissionValidation: string;
  maintenanceTitle: string;
  maintenanceMessage: string;
  maintenanceRetry: string;
  maintenanceStatusError: string;
  reviewQueueTitle: string;
  reviewQueueSubtitle: string;
  reviewQueueLoadError: string;
  reviewQueueEmpty: string;
  reviewPendingTab: string;
  reviewApprovedTab: string;
  approvedQueueTitle: string;
  approvedQueueSubtitle: string;
  approvedQueueLoadError: string;
  approvedQueueEmpty: string;
  reviewOwner: string;
  reviewApprove: string;
  reviewReject: string;
  confirmApproveTitle: string;
  confirmApproveMessage: string;
  confirmRejectTitle: string;
  confirmRejectMessage: string;
  confirmApprove: string;
  reviewRejectReason: string;
  reviewRejectPlaceholder: string;
  reviewCancel: string;
  reviewConfirmReject: string;
  reviewAccessDenied: string;
  reviewActionError: string;
  register: string;
  termsLead: string;
  terms: string;
  and: string;
  privacy: string;
  phoneSignupTitle: string;
  phoneLoginTitle: string;
  phoneDescription: string;
  mobileLabel: string;
  countryCodeLabel: string;
  phoneHelp: string;
  continue: string;
  existingAccount: string;
  newAccount: string;
  switchToLogin: string;
  switchToSignup: string;
  otpTitle: string;
  otpHelp: string;
  otpLabel: string;
  demoOtpHint: string;
  verifyOtp: string;
  changePhone: string;
  profileTitle: string;
  profileSubtitle: string;
  nameLabel: string;
  villageLabel: string;
  villagePlaceholder: string;
  finishSignup: string;
  successSignupTitle: string;
  successLoginTitle: string;
  successMessage: string;
  continueToMarketplace: string;
  dashboardEyebrow: string;
  profilePageTitle: string;
  profilePageSubtitle: string;
  profileSaved: string;
  userGreeting: string;
  userGreetingFallback: string;
  userSignOut: string;
  userSignOutError: string;
  userMenuLabel: string;
  userMenuOpen: string;
  userMenuClose: string;
  userMenuButtonLabel: string;
  userMenuDashboard: string;
  userBookings: string;
  userListings: string;
  userBookingsSubtitle: string;
  bookingRequestLabel: string;
  bookingStartLabel: string;
  bookingEndLabel: string;
  bookingDriverMode: string;
  bookingWithDriverOption: string;
  bookingSelfDriveOption: string;
  bookingHandoverMode: string;
  bookingDeliveryOption: string;
  bookingPickupOption: string;
  bookingMinimumHours: string;
  bookingDurationError: string;
  bookingSubmit: string;
  bookingSubmitError: string;
  bookingTimeUnavailable: string;
  bookingSignInPrompt: string;
  bookingFlowNote: string;
  bookingMineTab: string;
  bookingIncomingTab: string;
  bookingStatusRequested: string;
  bookingStatusConfirmed: string;
  bookingStatusRejected: string;
  bookingStatusCancelled: string;
  bookingStatusOther: string;
  bookingEstimatedTotal: string;
  bookingReference: string;
  bookingOwner: string;
  bookingRenter: string;
  bookingApprove: string;
  bookingReject: string;
  bookingCancelRequest: string;
  bookingMineEmpty: string;
  bookingIncomingEmpty: string;
  bookingsLoadError: string;
  bookingActionError: string;
  userProfileLoadError: string;
  userProfile: string;
  userNameLabel: string;
  userSaveName: string;
  userNameRequired: string;
  userNameUpdateError: string;
  dashboardTitle: string;
  dashboardSubtitle: string;
  hireOption: string;
  hireOptionDescription: string;
  listOption: string;
  listOptionDescription: string;
  browseEquipment: string;
  addEquipment: string;
  yourListings: string;
  noListings: string;
  startListing: string;
  continueDraft: string;
  updateListing: string;
  deleteDraft: string;
  deleteDraftConfirmation: string;
  listingStatusDraft: string;
  listingStatusReview: string;
  listingStatusVerified: string;
  listingStatusRejected: string;
  listingStatusChangesRequested: string;
  listingStatusUnknown: string;
  pendingReviewMessage: string;
  untitledListing: string;
  hour: string;
  backToDashboard: string;
  listingTitle: string;
  listingSubtitle: string;
  equipmentDetails: string;
  equipmentTypeLabel: string;
  equipmentTypePlaceholder: string;
  equipmentNameLabel: string;
  equipmentNamePlaceholder: string;
  brandModelLabel: string;
  yearLabel: string;
  horsepowerLabel: string;
  descriptionLabel: string;
  availabilityLabel: string;
  availabilityPlaceholder: string;
  rentalDetails: string;
  hourlyRateLabel: string;
  minimumHoursLabel: string;
  rentalOptions: string;
  withDriverLabel: string;
  selfDriveLabel: string;
  handoverOptions: string;
  deliveryLabel: string;
  pickupLabel: string;
  photosLabel: string;
  photosHint: string;
  addPhotos: string;
  equipmentPhotoAlt: string;
  removePhoto: string;
  saveDraftLabel: string;
  sendForReviewLabel: string;
  reviewBeforePublish: string;
  listingValidationError: string;
  photoError: string;
  draftNotFound: string;
  listingLocationTitle: string;
  listingLocationHint: string;
  locationVisibilityNotice: string;
  mapPickerLabel: string;
  useMyLocation: string;
  locationSelected: string;
  locationPermissionError: string;
  locationUnavailable: string;
  locationRequired: string;
  locationSaveError: string;
  addressSearchLabel: string;
  addressSearchPlaceholder: string;
  addressSearchLoading: string;
  addressSearchError: string;
  addressSearchEmpty: string;
  addressSearchAttribution: string;
  saveMapLocation: string;
  setMapLocation: string;
  updateMapLocation: string;
  hireTitle: string;
  hireSubtitle: string;
  hireSearchLabel: string;
  hireSearchPlaceholder: string;
  hireRadiusLabel: string;
  hireAnyDistance: string;
  hireLocationLoading: string;
  hireLocationUnavailable: string;
  hireLocationReady: string;
  hireYouAreHere: string;
  hireMapTitle: string;
  hireResultCount: string;
  hireListingsWithoutLocation: string;
  hireResultsTitle: string;
  hireNoListings: string;
  hireNoMatchingListings: string;
  hireLoadError: string;
  showOnMap: string;
  mapLocationPending: string;
  back: string;
  phoneError: string;
  otpError: string;
  profileError: string;
  apiUnavailable: string;
  listingLoadError: string;
  listingSaveError: string;
  listingDeleteError: string;
  retry: string;
  loading: string;
  termsNotice: string;
  privacyNotice: string;
}

const translations: Record<LanguageCode, AppCopy> = {
  pa: {
    brandLabel: 'Kissan Sewa ਮੁੱਖ ਪੰਨਾ',
    languageLabel: 'ਭਾਸ਼ਾ ਚੁਣੋ',
    eyebrow: 'ਕਿਸਾਨਾਂ ਲਈ ਸੌਖੀ ਸੇਵਾ',
    title: 'ਆਪਣੇ ਨੇੜੇ ਖੇਤੀ ਦੇ ਸੰਦ ਲੱਭੋ',
    description: 'ਖੇਤੀ ਦੇ ਕੰਮ ਲਈ ਸੰਦ-ਸਾਮਾਨ ਲੱਭੋ, ਕਿਰਾਇਆ ਵੇਖੋ ਅਤੇ ਬੁਕਿੰਗ ਦੀ ਬੇਨਤੀ ਕਰੋ—ਸਭ ਕੁਝ ਇੱਕੋ ਥਾਂ।',
    nearby: 'ਆਪਣੇ ਨੇੜੇ ਖੇਤੀ ਦੇ ਸੰਦ',
    trusted: 'ਜਾਂਚੀਆਂ ਹੋਈਆਂ ਲਿਸਟਿੰਗਾਂ',
    clearPricing: 'ਸਾਫ਼ ਘੰਟਾਵਾਰ ਕਿਰਾਇਆ',
    benefitsLabel: 'ਸੇਵਾ ਦੇ ਫਾਇਦੇ',
    getStartedLabel: 'ਸ਼ੁਰੂ ਕਰੋ',
    illustrationDescription: 'ਖੇਤਾਂ ਵਿੱਚ ਹਰੀ ਖੇਤੀ ਮਸ਼ੀਨਰੀ',
    artCaption: 'ਪਿੰਡ ਦੀ ਮਸ਼ੀਨਰੀ, ਸੌਖੀ ਪਹੁੰਚ',
    login: 'ਮੋਬਾਈਲ ਨੰਬਰ ਨਾਲ ਜਾਰੀ ਰੱਖੋ',
    adminLogin: 'ਐਡਮਿਨ ਲਾਗਇਨ',
    adminLoginTitle: 'ਐਡਮਿਨ ਵਜੋਂ ਲਾਗਇਨ ਕਰੋ',
    adminLoginSubtitle: 'ਲਿਸਟ ਕੀਤੇ ਸੰਦਾਂ ਦੀ ਜਾਂਚ ਲਈ ਆਪਣਾ ਐਡਮਿਨ ਈਮੇਲ ਅਤੇ ਪਾਸਵਰਡ ਦਰਜ ਕਰੋ।',
    adminEmailLabel: 'ਐਡਮਿਨ ਈਮੇਲ',
    adminPasswordLabel: 'ਪਾਸਵਰਡ',
    adminSignIn: 'ਲਾਗਇਨ ਕਰੋ',
    adminLoginError: 'ਈਮੇਲ ਜਾਂ ਪਾਸਵਰਡ ਠੀਕ ਨਹੀਂ ਹੈ, ਜਾਂ ਐਡਮਿਨ ਲਾਗਇਨ ਸੈੱਟ ਨਹੀਂ ਹੈ।',
    adminSignOut: 'ਲਾਗਆਉਟ',
    adminMenuLabel: 'ਐਡਮਿਨ ਮੀਨੂ',
    adminMenuListings: 'ਲਿਸਟਿੰਗਾਂ',
    adminMenuUsers: 'ਯੂਜ਼ਰ',
    adminMenuSettings: 'ਸੈਟਿੰਗਾਂ',
    adminMenuSignOutError: 'ਲਾਗਆਉਟ ਨਹੀਂ ਹੋ ਸਕਿਆ। ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
    adminUsersTitle: 'ਯੂਜ਼ਰ',
    adminUsersSubtitle: 'Kissan Sewa ’ਤੇ ਰਜਿਸਟਰ ਹੋਏ ਮੈਂਬਰ ਖਾਤੇ ਵੇਖੋ।',
    adminUsersEmpty: 'ਹਾਲੇ ਕੋਈ ਮੈਂਬਰ ਖਾਤਾ ਨਹੀਂ ਹੈ।',
    adminUsersLoadError: 'ਯੂਜ਼ਰ ਲੋਡ ਨਹੀਂ ਹੋ ਸਕੇ। ਦੁਬਾਰਾ ਲਾਗਇਨ ਕਰੋ ਜਾਂ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
    adminUsersAccessDenied: 'ਤੁਹਾਨੂੰ ਯੂਜ਼ਰ ਵੇਖਣ ਦੀ ਇਜਾਜ਼ਤ ਨਹੀਂ ਹੈ।',
    adminUserNoName: 'ਨਾਮ ਸ਼ਾਮਲ ਨਹੀਂ',
    adminUserVerification: 'ਤਸਦੀਕ',
    adminUserJoined: 'ਸ਼ਾਮਲ ਹੋਏ',
    userStatusActive: 'ਚਾਲੂ',
    userStatusSuspended: 'ਮੁਅੱਤਲ',
    userStatusClosed: 'ਬੰਦ',
    userVerificationUnverified: 'ਤਸਦੀਕ ਨਹੀਂ ਹੋਈ',
    userVerificationPending: 'ਤਸਦੀਕ ਬਾਕੀ',
    userVerificationVerified: 'ਤਸਦੀਕ ਕੀਤੀ',
    userVerificationRejected: 'ਰੱਦ ਕੀਤੀ',
    adminSettingsTitle: 'ਸੈਟਿੰਗਾਂ',
    adminSettingsSubtitle: 'ਐਪ ਦੀ ਉਪਲਬਧਤਾ ਅਤੇ ਸੰਦਾਂ ਦੇ ਕਮਿਸ਼ਨ ਸੰਭਾਲੋ।',
    adminSettingsLoadError: 'ਐਡਮਿਨ ਸੈਟਿੰਗਾਂ ਲੋਡ ਨਹੀਂ ਹੋਈਆਂ। ਦੁਬਾਰਾ ਲਾਗਇਨ ਕਰੋ ਜਾਂ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
    adminSettingsSaveError: 'ਸੈਟਿੰਗ ਸੰਭਾਲੀ ਨਹੀਂ ਜਾ ਸਕੀ। ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
    adminAvailabilityTitle: 'ਐਪ ਦੀ ਉਪਲਬਧਤਾ',
    adminAvailabilityDescription: 'ਆਫਲਾਈਨ ਕਰਨ ’ਤੇ ਗੈਰ-ਐਡਮਿਨ ਲੋਕਾਂ ਨੂੰ ਰਖ-ਰਖਾਅ ਵਾਲਾ ਪੰਨਾ ਦਿਖੇਗਾ।',
    adminApplicationOnline: 'ਆਨਲਾਈਨ',
    adminApplicationOffline: 'ਆਫਲਾਈਨ',
    adminOfflineNotice: 'ਜਨਤਕ ਐਪ ਬੰਦ ਹੈ। ਐਡਮਿਨ ਪੰਨੇ ਚਾਲੂ ਰਹਿਣਗੇ।',
    adminSetOnline: 'ਐਪ ਆਨਲਾਈਨ ਕਰੋ',
    adminSetOffline: 'ਐਪ ਆਫਲਾਈਨ ਕਰੋ',
    adminCommissionTitle: 'ਸੰਦ ਦੀ ਕਿਸਮ ਅਨੁਸਾਰ ਕਮਿਸ਼ਨ',
    adminCommissionDescription: 'ਹਰ ਸੰਦ ਦੀ ਕਿਸਮ ਲਈ ਕਿਰਾਏ ਦੀ ਰਕਮ ਦਾ ਪ੍ਰਤੀਸ਼ਤ ਸੈੱਟ ਕਰੋ।',
    adminCommissionUnit: 'ਕਿਰਾਏ ਦੀ ਰਕਮ ’ਤੇ',
    adminCommissionPercent: 'ਕਮਿਸ਼ਨ',
    adminSaveCommission: 'ਕਮਿਸ਼ਨ ਸੰਭਾਲੋ',
    adminCommissionEmpty: 'ਕਮਿਸ਼ਨ ਸੈੱਟ ਕਰਨ ਲਈ ਪਹਿਲਾਂ ਸੰਦ ਦੀ ਲਿਸਟਿੰਗ ਹੋਣੀ ਚਾਹੀਦੀ ਹੈ।',
    adminCommissionValidation: 'ਕਮਿਸ਼ਨ 0 ਤੋਂ 100 ਪ੍ਰਤੀਸ਼ਤ ਦੇ ਵਿਚਕਾਰ ਦਰਜ ਕਰੋ।',
    maintenanceTitle: 'ਸੇਵਾ ਕੁਝ ਸਮੇਂ ਲਈ ਬੰਦ ਹੈ',
    maintenanceMessage: 'ਅਸੀਂ Kissan Sewa ’ਤੇ ਰਖ-ਰਖਾਅ ਕਰ ਰਹੇ ਹਾਂ। ਕਿਰਪਾ ਕਰਕੇ ਥੋੜ੍ਹੀ ਦੇਰ ਬਾਅਦ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
    maintenanceRetry: 'ਦੁਬਾਰਾ ਜਾਂਚੋ',
    maintenanceStatusError: 'ਸੇਵਾ ਦੀ ਹਾਲਤ ਜਾਂਚੀ ਨਹੀਂ ਜਾ ਸਕੀ। ਇੰਟਰਨੈੱਟ ਜਾਂਚ ਕੇ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
    reviewQueueTitle: 'ਜਾਂਚ ਲਈ ਸੰਦ',
    reviewQueueSubtitle: 'ਕਿਰਾਏ ਲਈ ਦਿਖਾਉਣ ਤੋਂ ਪਹਿਲਾਂ ਨਵੀਆਂ ਲਿਸਟਿੰਗਾਂ ਦੀ ਜਾਂਚ ਕਰੋ।',
    reviewQueueLoadError: 'ਜਾਂਚ ਵਾਲੀਆਂ ਲਿਸਟਿੰਗਾਂ ਲੋਡ ਨਹੀਂ ਹੋ ਸਕੀਆਂ। ਦੁਬਾਰਾ ਲਾਗਇਨ ਕਰੋ ਜਾਂ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
    reviewQueueEmpty: 'ਜਾਂਚ ਲਈ ਕੋਈ ਲਿਸਟਿੰਗ ਨਹੀਂ ਹੈ।',
    reviewPendingTab: 'ਜਾਂਚ ਲਈ ਬਾਕੀ',
    reviewApprovedTab: 'ਮਨਜ਼ੂਰ ਕੀਤੀਆਂ',
    approvedQueueTitle: 'ਮਨਜ਼ੂਰ ਕੀਤੇ ਸੰਦ',
    approvedQueueSubtitle: 'ਇਹ ਸੰਦ ਜਾਂਚ ਤੋਂ ਬਾਅਦ ਕਿਰਾਏ ਲਈ ਮਨਜ਼ੂਰ ਕੀਤੇ ਗਏ ਹਨ।',
    approvedQueueLoadError: 'ਮਨਜ਼ੂਰ ਕੀਤੀਆਂ ਲਿਸਟਿੰਗਾਂ ਲੋਡ ਨਹੀਂ ਹੋਈਆਂ। ਦੁਬਾਰਾ ਲਾਗਇਨ ਕਰੋ ਜਾਂ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
    approvedQueueEmpty: 'ਹਾਲੇ ਕੋਈ ਲਿਸਟਿੰਗ ਮਨਜ਼ੂਰ ਨਹੀਂ ਕੀਤੀ ਗਈ।',
    reviewOwner: 'ਮਾਲਕ',
    reviewApprove: 'ਮਨਜ਼ੂਰ ਕਰੋ',
    reviewReject: 'ਰੱਦ ਕਰੋ',
    confirmApproveTitle: 'ਲਿਸਟਿੰਗ ਮਨਜ਼ੂਰ ਕਰਨੀ ਹੈ?',
    confirmApproveMessage: 'ਮਨਜ਼ੂਰੀ ਤੋਂ ਬਾਅਦ ਇਹ ਸੰਦ ਕਿਰਾਏ ਲਈ ਦਿਖਾਇਆ ਜਾਵੇਗਾ।',
    confirmRejectTitle: 'ਲਿਸਟਿੰਗ ਰੱਦ ਕਰਨੀ ਹੈ?',
    confirmRejectMessage: 'ਰੱਦ ਕਰਨ ਦਾ ਕਾਰਨ ਮਾਲਕ ਨੂੰ ਦਿਖਾਇਆ ਜਾਵੇਗਾ।',
    confirmApprove: 'ਹਾਂ, ਮਨਜ਼ੂਰ ਕਰੋ',
    reviewRejectReason: 'ਰੱਦ ਕਰਨ ਦਾ ਕਾਰਨ',
    reviewRejectPlaceholder: 'ਮਾਲਕ ਨੂੰ ਦੱਸੋ ਕਿ ਲਿਸਟਿੰਗ ਕਿਉਂ ਰੱਦ ਕੀਤੀ ਗਈ ਹੈ।',
    reviewCancel: 'ਵਾਪਸ',
    reviewConfirmReject: 'ਰੱਦ ਕਰਨ ਦੀ ਪੁਸ਼ਟੀ ਕਰੋ',
    reviewAccessDenied: 'ਤੁਹਾਨੂੰ ਲਿਸਟਿੰਗਾਂ ਦੀ ਜਾਂਚ ਕਰਨ ਦੀ ਇਜਾਜ਼ਤ ਨਹੀਂ ਹੈ।',
    reviewActionError: 'ਫੈਸਲਾ ਸੰਭਾਲਿਆ ਨਹੀਂ ਜਾ ਸਕਿਆ। ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
    register: 'ਨਵਾਂ ਖਾਤਾ ਬਣਾਓ',
    termsLead: 'ਜਾਰੀ ਰੱਖ ਕੇ ਤੁਸੀਂ ਸਹਿਮਤ ਹੋ',
    terms: 'ਵਰਤੋਂ ਦੀਆਂ ਸ਼ਰਤਾਂ',
    and: 'ਅਤੇ',
    privacy: 'ਪਰਦੇਦਾਰੀ ਨੀਤੀ',
    phoneSignupTitle: 'ਆਪਣਾ ਮੋਬਾਈਲ ਨੰਬਰ ਦਿਓ',
    phoneLoginTitle: 'ਵਾਪਸ ਆਉਣ ਲਈ ਆਪਣਾ ਨੰਬਰ ਦਿਓ',
    phoneDescription: 'ਤੁਹਾਡੇ ਨੰਬਰ ਦੀ ਪੁਸ਼ਟੀ ਕਰਾਂਗੇ। ਪਾਸਵਰਡ ਦੀ ਲੋੜ ਨਹੀਂ।',
    mobileLabel: 'ਮੋਬਾਈਲ ਨੰਬਰ',
    countryCodeLabel: 'ਭਾਰਤ ਦਾ ਕੋਡ',
    phoneHelp: 'ਡੈਮੋ: ਕੋਈ ਵੀ 10 ਅੰਕਾਂ ਦਾ ਨੰਬਰ ਚੱਲੇਗਾ। SMS ਨਹੀਂ ਭੇਜਿਆ ਜਾਵੇਗਾ।',
    continue: 'ਜਾਰੀ ਰੱਖੋ',
    existingAccount: 'ਕੀ ਪਹਿਲਾਂ ਹੀ ਖਾਤਾ ਹੈ?',
    newAccount: 'Kissan Sewa ’ਤੇ ਨਵੇਂ ਹੋ?',
    switchToLogin: 'ਲੌਗ ਇਨ ਕਰੋ',
    switchToSignup: 'ਖਾਤਾ ਬਣਾਓ',
    otpTitle: 'ਨੰਬਰ ਦੀ ਪੁਸ਼ਟੀ ਕਰੋ',
    otpHelp: 'ਨੰਬਰ ਲਈ 6 ਅੰਕਾਂ ਦਾ ਕੋਡ ਦਰਜ ਕਰੋ:',
    otpLabel: '6 ਅੰਕਾਂ ਦਾ OTP ਕੋਡ',
    demoOtpHint: 'ਡੈਮੋ: ਕੋਈ ਵੀ 6 ਅੰਕ ਚੱਲਣਗੇ। SMS ਨਹੀਂ ਭੇਜਿਆ ਜਾਵੇਗਾ।',
    verifyOtp: 'ਪੁਸ਼ਟੀ ਕਰੋ',
    changePhone: 'ਨੰਬਰ ਬਦਲੋ',
    profileTitle: 'ਤੁਹਾਡਾ ਨਾਮ ਕੀ ਹੈ?',
    profileSubtitle: 'ਬਸ ਦੋ ਛੋਟੀਆਂ ਜਾਣਕਾਰੀਆਂ, ਤਾਂ ਜੋ ਨੇੜਲੇ ਸੰਦ ਲੱਭ ਸਕੀਏ।',
    nameLabel: 'ਤੁਹਾਡਾ ਨਾਮ',
    villageLabel: 'ਪਿੰਡ',
    villagePlaceholder: 'ਆਪਣੇ ਪਿੰਡ ਦਾ ਨਾਮ ਲਿਖੋ',
    finishSignup: 'ਖਾਤਾ ਪੂਰਾ ਕਰੋ',
    successSignupTitle: 'ਤੁਹਾਡਾ ਖਾਤਾ ਤਿਆਰ ਹੈ!',
    successLoginTitle: 'ਤੁਸੀਂ ਲੌਗ ਇਨ ਹੋ ਗਏ ਹੋ!',
    successMessage: 'ਤੁਹਾਡਾ ਖਾਤਾ ਸਰਵਰ ’ਤੇ ਸੰਭਾਲਿਆ ਗਿਆ ਹੈ। OTP ਦੀ ਪੁਸ਼ਟੀ ਹਾਲੇ ਡੈਮੋ ਹੈ।',
    continueToMarketplace: 'ਅੱਗੇ ਵਧੋ',
    dashboardEyebrow: 'ਕਿਸਾਨ ਸੇਵਾ',
    profilePageTitle: 'ਪ੍ਰੋਫ਼ਾਈਲ',
    profilePageSubtitle: 'ਆਪਣੇ ਖਾਤੇ ਵਿੱਚ ਦਿਖਾਇਆ ਜਾਣ ਵਾਲਾ ਨਾਮ ਅੱਪਡੇਟ ਕਰੋ।',
    profileSaved: 'ਤੁਹਾਡੀ ਪ੍ਰੋਫ਼ਾਈਲ ਅੱਪਡੇਟ ਹੋ ਗਈ ਹੈ।',
    userGreeting: 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ',
    userGreetingFallback: 'ਦੋਸਤ',
    userSignOut: 'ਲਾਗਆਉਟ',
    userSignOutError: 'ਲਾਗਆਉਟ ਨਹੀਂ ਹੋ ਸਕਿਆ। ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
    userMenuLabel: 'ਉਪਭੋਗਤਾ ਮੀਨੂ',
    userMenuOpen: 'ਮੀਨੂ ਖੋਲ੍ਹੋ',
    userMenuClose: 'ਮੀਨੂ ਬੰਦ ਕਰੋ',
    userMenuButtonLabel: 'ਮੀਨੂ',
    userMenuDashboard: 'ਡੈਸ਼ਬੋਰਡ',
    userBookings: 'ਮੇਰੀਆਂ ਬੁਕਿੰਗਾਂ',
    userListings: 'ਮੇਰੀਆਂ ਲਿਸਟਿੰਗਾਂ',
    userBookingsSubtitle: 'ਆਪਣੀਆਂ ਬੇਨਤੀਆਂ ਦੀ ਹਾਲਤ ਵੇਖੋ ਅਤੇ ਆਪਣੇ ਸੰਦ ਲਈ ਆਈਆਂ ਬੇਨਤੀਆਂ ਦਾ ਜਵਾਬ ਦਿਓ।',
    bookingRequestLabel: 'ਬੁਕਿੰਗ ਦੀ ਬੇਨਤੀ ਕਰੋ',
    bookingStartLabel: 'ਸ਼ੁਰੂ ਹੋਣ ਦੀ ਤਾਰੀਖ ਅਤੇ ਸਮਾਂ',
    bookingEndLabel: 'ਸਮਾਪਤੀ ਦੀ ਤਾਰੀਖ ਅਤੇ ਸਮਾਂ',
    bookingDriverMode: 'ਚਲਾਉਣ ਦਾ ਤਰੀਕਾ',
    bookingWithDriverOption: 'ਡਰਾਈਵਰ ਸਮੇਤ',
    bookingSelfDriveOption: 'ਕਿਰਾਏਦਾਰ ਖੁਦ ਚਲਾਏਗਾ',
    bookingHandoverMode: 'ਸੰਦ ਪ੍ਰਾਪਤ ਕਰਨ ਦਾ ਤਰੀਕਾ',
    bookingDeliveryOption: 'ਮਾਲਕ ਪਹੁੰਚਾਏਗਾ',
    bookingPickupOption: 'ਮਾਲਕ ਤੋਂ ਲੈਣਾ',
    bookingMinimumHours: 'ਘੱਟੋ-ਘੱਟ ਕਿਰਾਏ ਦੇ ਘੰਟੇ',
    bookingDurationError: 'ਚੁਣਿਆ ਸਮਾਂ ਘੱਟੋ-ਘੱਟ ਕਿਰਾਏ ਦੇ ਸਮੇਂ ਤੋਂ ਘੱਟ ਹੈ।',
    bookingSubmit: 'ਬੇਨਤੀ ਭੇਜੋ',
    bookingSubmitError: 'ਬੁਕਿੰਗ ਦੀ ਬੇਨਤੀ ਨਹੀਂ ਭੇਜੀ ਜਾ ਸਕੀ। ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
    bookingTimeUnavailable: 'ਇਸ ਸਮੇਂ ਸੰਦ ਉਪਲਬਧ ਨਹੀਂ ਹੈ। ਹੋਰ ਸਮਾਂ ਚੁਣੋ।',
    bookingSignInPrompt: 'ਬੁਕਿੰਗ ਦੀ ਬੇਨਤੀ ਕਰਨ ਲਈ ਪਹਿਲਾਂ ਲਾਗਇਨ ਕਰੋ।',
    bookingFlowNote: 'ਬੁਕਿੰਗ ਮਾਲਕ ਦੀ ਮਨਜ਼ੂਰੀ ਤੋਂ ਬਾਅਦ ਪੱਕੀ ਹੋਵੇਗੀ। ਇਸ ਪੜਾਅ ਵਿੱਚ ਆਨਲਾਈਨ ਭੁਗਤਾਨ ਨਹੀਂ ਲਿਆ ਜਾਂਦਾ।',
    bookingMineTab: 'ਮੇਰੀਆਂ ਬੇਨਤੀਆਂ',
    bookingIncomingTab: 'ਮੇਰੇ ਸੰਦ ਲਈ ਬੇਨਤੀਆਂ',
    bookingStatusRequested: 'ਮਨਜ਼ੂਰੀ ਦੀ ਉਡੀਕ',
    bookingStatusConfirmed: 'ਮਨਜ਼ੂਰ',
    bookingStatusRejected: 'ਰੱਦ',
    bookingStatusCancelled: 'ਕੈਂਸਲ',
    bookingStatusOther: 'ਹਾਲਤ',
    bookingEstimatedTotal: 'ਅੰਦਾਜ਼ਨ ਕੁੱਲ',
    bookingReference: 'ਬੁਕਿੰਗ ਨੰਬਰ',
    bookingOwner: 'ਸੰਦ ਦਾ ਮਾਲਕ',
    bookingRenter: 'ਬੇਨਤੀ ਕਰਨ ਵਾਲਾ',
    bookingApprove: 'ਮਨਜ਼ੂਰ ਕਰੋ',
    bookingReject: 'ਰੱਦ ਕਰੋ',
    bookingCancelRequest: 'ਬੇਨਤੀ ਵਾਪਸ ਲਵੋ',
    bookingMineEmpty: 'ਤੁਸੀਂ ਹਾਲੇ ਕੋਈ ਬੁਕਿੰਗ ਬੇਨਤੀ ਨਹੀਂ ਭੇਜੀ।',
    bookingIncomingEmpty: 'ਤੁਹਾਡੇ ਸੰਦ ਲਈ ਹਾਲੇ ਕੋਈ ਬੇਨਤੀ ਨਹੀਂ ਆਈ।',
    bookingsLoadError: 'ਬੁਕਿੰਗਾਂ ਲੋਡ ਨਹੀਂ ਹੋ ਸਕੀਆਂ। ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
    bookingActionError: 'ਬੁਕਿੰਗ ਅੱਪਡੇਟ ਨਹੀਂ ਹੋ ਸਕੀ। ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
    userProfileLoadError: 'ਤੁਹਾਡੀ ਜਾਣਕਾਰੀ ਲੋਡ ਨਹੀਂ ਹੋ ਸਕੀ। ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
    userProfile: 'ਪ੍ਰੋਫ਼ਾਈਲ',
    userNameLabel: 'ਤੁਹਾਡਾ ਨਾਮ',
    userSaveName: 'ਨਾਂ ਸੰਭਾਲੋ',
    userNameRequired: 'ਕਿਰਪਾ ਕਰਕੇ ਆਪਣਾ ਨਾਮ ਦਰਜ ਕਰੋ।',
    userNameUpdateError: 'ਨਾਮ ਅੱਪਡੇਟ ਨਹੀਂ ਹੋ ਸਕਿਆ। ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
    dashboardTitle: 'ਤੁਸੀਂ ਕੀ ਕਰਨਾ ਚਾਹੁੰਦੇ ਹੋ?',
    dashboardSubtitle: 'ਕਿਰਾਏ ’ਤੇ ਸੰਦ ਲਵੋ ਜਾਂ ਆਪਣੇ ਸੰਦ ਕਿਰਾਏ ਲਈ ਦਿਓ—ਦੋਵੇਂ ਚੋਣਾਂ ਤੁਹਾਡੇ ਲਈ ਹਨ।',
    hireOption: 'ਕਿਰਾਏ ’ਤੇ ਲਵੋ',
    hireOptionDescription: 'ਆਪਣੇ ਖੇਤੀ ਦੇ ਕੰਮ ਲਈ ਨੇੜਲੇ ਸੰਦ ਲੱਭੋ।',
    listOption: 'ਕਿਰਾਏ ਲਈ ਲਿਸਟ ਕਰੋ',
    listOptionDescription: 'ਆਪਣੇ ਸੰਦ ਦੀ ਜਾਣਕਾਰੀ ਦਿਓ ਅਤੇ ਕਿਰਾਏ ਦੀਆਂ ਬੇਨਤੀਆਂ ਲਵੋ।',
    browseEquipment: 'ਸੰਦ ਲੱਭੋ',
    addEquipment: 'ਸੰਦ ਜੋੜੋ',
    yourListings: 'ਤੁਹਾਡੀਆਂ ਲਿਸਟਿੰਗਾਂ',
    noListings: 'ਤੁਸੀਂ ਹਾਲੇ ਕੋਈ ਸੰਦ ਲਿਸਟ ਨਹੀਂ ਕੀਤਾ। ਸ਼ੁਰੂ ਕਰਨ ਲਈ ਆਪਣਾ ਪਹਿਲਾ ਸੰਦ ਜੋੜੋ।',
    startListing: 'ਪਹਿਲਾ ਸੰਦ ਲਿਸਟ ਕਰੋ',
    continueDraft: 'ਡਰਾਫਟ ਜਾਰੀ ਰੱਖੋ',
    updateListing: 'ਲਿਸਟਿੰਗ ਵਿੱਚ ਸੋਧ ਕਰੋ',
    deleteDraft: 'ਡਰਾਫਟ ਮਿਟਾਓ',
    deleteDraftConfirmation: 'ਕੀ ਤੁਸੀਂ ਇਹ ਡਰਾਫਟ ਮਿਟਾਉਣਾ ਚਾਹੁੰਦੇ ਹੋ? ਇਹ ਵਾਪਸ ਨਹੀਂ ਲਿਆ ਜਾ ਸਕਦਾ।',
    listingStatusDraft: 'ਡਰਾਫਟ',
    listingStatusReview: 'ਜਾਂਚ ਅਧੀਨ',
    listingStatusVerified: 'ਪੁਸ਼ਟੀ ਕੀਤੀ',
    listingStatusRejected: 'ਰੱਦ ਕੀਤੀ',
    listingStatusChangesRequested: 'ਸੋਧ ਦੀ ਲੋੜ',
    listingStatusUnknown: 'ਹਾਲਤ ਉਪਲਬਧ ਨਹੀਂ',
    pendingReviewMessage: 'ਐਡਮਿਨ ਦੀ ਜਾਂਚ ਤੋਂ ਬਾਅਦ ਮਨਜ਼ੂਰ ਲਿਸਟਿੰਗ ਦੀ ਹਾਲਤ “ਪੁਸ਼ਟੀ ਕੀਤੀ” ਹੋ ਜਾਵੇਗੀ।',
    untitledListing: 'ਬਿਨਾਂ ਨਾਮ ਵਾਲਾ ਸੰਦ',
    hour: 'ਘੰਟਾ',
    backToDashboard: 'ਚੋਣਾਂ ’ਤੇ ਵਾਪਸ ਜਾਓ',
    listingTitle: 'ਆਪਣਾ ਸੰਦ ਕਿਰਾਏ ਲਈ ਲਿਸਟ ਕਰੋ',
    listingSubtitle: 'ਸੰਦ ਬਾਰੇ ਜਾਣਕਾਰੀ ਭਰੋ। ਤੁਸੀਂ ਇਸਨੂੰ ਡਰਾਫਟ ਵਜੋਂ ਸੰਭਾਲ ਸਕਦੇ ਹੋ ਜਾਂ ਜਾਂਚ ਲਈ ਭੇਜ ਸਕਦੇ ਹੋ।',
    equipmentDetails: 'ਸੰਦ ਦੀ ਜਾਣਕਾਰੀ',
    equipmentTypeLabel: 'ਸੰਦ ਦੀ ਕਿਸਮ',
    equipmentTypePlaceholder: 'ਜਿਵੇਂ ਟਰੈਕਟਰ, ਰੋਟਾਵੇਟਰ',
    equipmentNameLabel: 'ਸੰਦ ਦਾ ਨਾਮ',
    equipmentNamePlaceholder: 'ਜਿਵੇਂ ਮੇਰਾ ਟਰੈਕਟਰ',
    brandModelLabel: 'ਕੰਪਨੀ ਅਤੇ ਮਾਡਲ',
    yearLabel: 'ਬਣਾਉਣ ਦਾ ਸਾਲ',
    horsepowerLabel: 'ਹਾਰਸਪਾਵਰ (HP)',
    descriptionLabel: 'ਹੋਰ ਜਾਣਕਾਰੀ',
    availabilityLabel: 'ਕਿਹੜੇ ਦਿਨ ਅਤੇ ਸਮੇਂ ਉਪਲਬਧ ਹੈ?',
    availabilityPlaceholder: 'ਜਿਵੇਂ ਹਰ ਰੋਜ਼, ਸਵੇਰੇ 8 ਤੋਂ ਸ਼ਾਮ 6 ਵਜੇ ਤੱਕ',
    rentalDetails: 'ਕਿਰਾਏ ਦੀ ਜਾਣਕਾਰੀ',
    hourlyRateLabel: 'ਘੰਟੇ ਦਾ ਕਿਰਾਇਆ',
    minimumHoursLabel: 'ਘੱਟੋ-ਘੱਟ ਘੰਟੇ',
    rentalOptions: 'ਕਿਰਾਏ ਦੇ ਤਰੀਕੇ',
    withDriverLabel: 'ਡਰਾਈਵਰ ਸਮੇਤ',
    selfDriveLabel: 'ਕਿਰਾਏਦਾਰ ਖੁਦ ਚਲਾ ਸਕਦਾ ਹੈ',
    handoverOptions: 'ਸੰਦ ਕਿਵੇਂ ਮਿਲੇਗਾ?',
    deliveryLabel: 'ਮੈਂ ਪਹੁੰਚਾ ਸਕਦਾ/ਸਕਦੀ ਹਾਂ',
    pickupLabel: 'ਕਿਰਾਏਦਾਰ ਮੇਰੇ ਕੋਲੋਂ ਲੈ ਸਕਦਾ ਹੈ',
    photosLabel: 'ਸੰਦ ਦੀਆਂ ਤਸਵੀਰਾਂ',
    photosHint: 'ਜਾਂਚ ਲਈ ਘੱਟੋ-ਘੱਟ 1 ਅਤੇ ਵੱਧ ਤੋਂ ਵੱਧ 3 ਤਸਵੀਰਾਂ ਜੋੜੋ। ਤਸਵੀਰਾਂ ਛੋਟੀਆਂ ਕਰਕੇ ਇਸ ਡਿਵਾਈਸ ’ਤੇ ਸੰਭਾਲੀਆਂ ਜਾਣਗੀਆਂ।',
    addPhotos: 'ਤਸਵੀਰਾਂ ਚੁਣੋ',
    equipmentPhotoAlt: 'ਲਿਸਟ ਕੀਤੇ ਸੰਦ ਦੀ ਤਸਵੀਰ',
    removePhoto: 'ਤਸਵੀਰ ਹਟਾਓ',
    saveDraftLabel: 'ਡਰਾਫਟ ਸੰਭਾਲੋ',
    sendForReviewLabel: 'ਜਾਂਚ ਲਈ ਭੇਜੋ',
    reviewBeforePublish: 'ਜਾਂਚ ਪੂਰੀ ਹੋਣ ਤੋਂ ਬਾਅਦ ਹੀ ਸੰਦ ਕਿਰਾਏ ਲਈ ਦਿਖੇਗਾ।',
    listingValidationError: 'ਜਾਂਚ ਲਈ ਭੇਜਣ ਤੋਂ ਪਹਿਲਾਂ ਸੰਦ ਦੀ ਕਿਸਮ, ਨਾਮ, ਪਿੰਡ, ਨਕਸ਼ੇ ਦਾ ਪਿਨ, ਕਿਰਾਇਆ, ਤਸਵੀਰ ਅਤੇ ਕਿਰਾਏ ਦੇ ਵਿਕਲਪ ਭਰੋ।',
    photoError: '3 ਤੱਕ ਤਸਵੀਰਾਂ ਚੁਣੋ। ਸਿਰਫ਼ ਤਸਵੀਰਾਂ ਵਰਤੋ ਅਤੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
    draftNotFound: 'ਇਹ ਡਰਾਫਟ ਨਹੀਂ ਮਿਲਿਆ। ਤੁਹਾਡੀਆਂ ਲਿਸਟਿੰਗਾਂ ਤੋਂ ਦੁਬਾਰਾ ਖੋਲ੍ਹੋ।',
    listingLocationTitle: 'ਸੰਦ ਦਾ ਨਕਸ਼ੇ ’ਤੇ ਸਥਾਨ',
    listingLocationHint: 'ਨਕਸ਼ੇ ’ਤੇ ਟੈਪ ਕਰੋ ਜਾਂ ਪਿਨ ਖਿੱਚ ਕੇ ਸੰਦ ਦਾ ਸਥਾਨ ਚੁਣੋ।',
    locationVisibilityNotice: 'ਇਹ ਪਿਨ ਸੰਦ ਖੋਜਣ ਵਾਲੇ ਹਰ ਵਿਅਕਤੀ ਨੂੰ ਨਕਸ਼ੇ ’ਤੇ ਦਿਖੇਗਾ। ਗੋਪਨੀਯਤਾ ਲਈ ਸੁਰੱਖਿਅਤ ਮਿਲਣ ਵਾਲੀ ਥਾਂ ਚੁਣੋ।',
    mapPickerLabel: 'ਸੰਦ ਦਾ ਸਥਾਨ ਚੁਣਨ ਲਈ ਨਕਸ਼ਾ',
    useMyLocation: 'ਮੇਰੀ ਮੌਜੂਦਾ ਥਾਂ ਵਰਤੋ',
    locationSelected: 'ਨਕਸ਼ੇ ’ਤੇ ਪਿਨ ਚੁਣਿਆ ਗਿਆ।',
    locationPermissionError: 'ਤੁਹਾਡੀ ਮੌਜੂਦਾ ਥਾਂ ਨਹੀਂ ਮਿਲੀ। ਇਜਾਜ਼ਤ ਦਿਓ ਜਾਂ ਨਕਸ਼ੇ ’ਤੇ ਪਿਨ ਖਿੱਚੋ।',
    locationUnavailable: 'ਇਸ ਡਿਵਾਈਸ ’ਤੇ ਥਾਂ ਦੀ ਸਹੂਲਤ ਉਪਲਬਧ ਨਹੀਂ। ਨਕਸ਼ੇ ’ਤੇ ਪਿਨ ਚੁਣੋ।',
    locationRequired: 'ਸੰਦ ਕਿਰਾਏ ਲਈ ਭੇਜਣ ਤੋਂ ਪਹਿਲਾਂ ਨਕਸ਼ੇ ’ਤੇ ਥਾਂ ਚੁਣੋ।',
    locationSaveError: 'ਨਕਸ਼ੇ ਦਾ ਸਥਾਨ ਸੰਭਾਲਿਆ ਨਹੀਂ ਜਾ ਸਕਿਆ। ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
    addressSearchLabel: 'ਪਤਾ ਲੱਭੋ',
    addressSearchPlaceholder: 'ਪਿੰਡ, ਪਤਾ ਜਾਂ ਥਾਂ ਲਿਖੋ',
    addressSearchLoading: 'ਪਤਾ ਲੱਭ ਰਹੇ ਹਾਂ…',
    addressSearchError: 'ਪਤੇ ਦੀ ਖੋਜ ਹੁਣ ਉਪਲਬਧ ਨਹੀਂ। ਨਕਸ਼ੇ ’ਤੇ ਪਿਨ ਚੁਣੋ।',
    addressSearchEmpty: 'ਕੋਈ ਸੁਝਾਅ ਨਹੀਂ ਮਿਲਿਆ। ਨਕਸ਼ੇ ’ਤੇ ਪਿਨ ਚੁਣੋ।',
    addressSearchAttribution: 'ਸੁਝਾਅ Photon ਅਤੇ OpenStreetMap ਤੋਂ ਹਨ; ਖੋਜ ਲਈ ਲਿਖਿਆ ਪਤਾ ਉਨ੍ਹਾਂ ਨੂੰ ਭੇਜਿਆ ਜਾਂਦਾ ਹੈ।',
    saveMapLocation: 'ਸਥਾਨ ਸੰਭਾਲੋ',
    setMapLocation: 'ਨਕਸ਼ੇ ’ਤੇ ਪਿਨ ਜੋੜੋ',
    updateMapLocation: 'ਨਕਸ਼ੇ ਦਾ ਪਿਨ ਬਦਲੋ',
    hireTitle: 'ਕਿਰਾਏ ਲਈ ਸੰਦ ਲੱਭੋ',
    hireSubtitle: 'ਨੇੜਲੇ ਮਨਜ਼ੂਰਸ਼ੁਦਾ ਸੰਦ ਨਕਸ਼ੇ ਅਤੇ ਸੂਚੀ ਵਿੱਚ ਵੇਖੋ।',
    hireSearchLabel: 'ਸੰਦ ਜਾਂ ਇਲਾਕਾ ਲੱਭੋ',
    hireSearchPlaceholder: 'ਸੰਦ ਦਾ ਨਾਮ ਜਾਂ ਪਿੰਡ ਲਿਖੋ',
    hireRadiusLabel: 'ਖੋਜ ਦੀ ਦੂਰੀ',
    hireAnyDistance: 'ਕੋਈ ਵੀ ਦੂਰੀ',
    hireLocationLoading: 'ਨੇੜਲੇ ਸੰਦ ਦਿਖਾਉਣ ਲਈ ਤੁਹਾਡੀ ਮੌਜੂਦਾ ਥਾਂ ਲੱਭ ਰਹੇ ਹਾਂ…',
    hireLocationUnavailable: 'ਥਾਂ ਨਹੀਂ ਮਿਲੀ, ਇਸ ਲਈ ਦੂਰੀ ਅਨੁਸਾਰ ਛਾਂਟ ਬੰਦ ਹੈ। ਨਾਮ ਜਾਂ ਇਲਾਕੇ ਨਾਲ ਖੋਜ ਜਾਰੀ ਰੱਖੋ।',
    hireLocationReady: 'ਲਿਸਟਿੰਗਾਂ ਚੁਣੀ ਦੂਰੀ ਅਨੁਸਾਰ ਛਾਂਟੀਆਂ ਜਾ ਰਹੀਆਂ ਹਨ। ਖੋਜ ਵਧਾਉਣ ਲਈ ਦੂਰੀ ਬਦਲੋ।',
    hireYouAreHere: 'ਤੁਹਾਡੀ ਮੌਜੂਦਾ ਥਾਂ',
    hireMapTitle: 'ਸੰਦਾਂ ਦਾ ਨਕਸ਼ਾ',
    hireResultCount: 'ਸੰਦ',
    hireListingsWithoutLocation: 'ਲਿਸਟਿੰਗਾਂ ਦਾ ਪਿਨ ਨਹੀਂ ਹੈ, ਇਸ ਲਈ ਉਨ੍ਹਾਂ ਦੀ ਦੂਰੀ ਨਹੀਂ ਮਾਪੀ ਜਾ ਸਕਦੀ।',
    hireResultsTitle: 'ਉਪਲਬਧ ਸੰਦ',
    hireNoListings: 'ਇਸ ਵੇਲੇ ਕਿਰਾਏ ਲਈ ਕੋਈ ਮਨਜ਼ੂਰਸ਼ੁਦਾ ਸੰਦ ਨਹੀਂ ਹੈ।',
    hireNoMatchingListings: 'ਇਸ ਖੋਜ ਜਾਂ ਦੂਰੀ ਵਿੱਚ ਕੋਈ ਸੰਦ ਨਹੀਂ ਮਿਲਿਆ। ਖੋਜ ਬਦਲੋ ਜਾਂ ਦੂਰੀ ਵਧਾਓ।',
    hireLoadError: 'ਕਿਰਾਏ ਲਈ ਸੰਦ ਲੋਡ ਨਹੀਂ ਹੋ ਸਕੇ। ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
    showOnMap: 'ਨਕਸ਼ੇ ’ਤੇ ਵੇਖੋ',
    mapLocationPending: 'ਨਕਸ਼ੇ ਦਾ ਪਿਨ ਬਾਕੀ',
    back: 'ਪਿੱਛੇ',
    phoneError: 'ਕਿਰਪਾ ਕਰਕੇ 10 ਅੰਕਾਂ ਦਾ ਮੋਬਾਈਲ ਨੰਬਰ ਦਰਜ ਕਰੋ।',
    otpError: 'ਕਿਰਪਾ ਕਰਕੇ 6 ਅੰਕਾਂ ਦਾ ਕੋਡ ਦਰਜ ਕਰੋ।',
    profileError: 'ਕਿਰਪਾ ਕਰਕੇ ਆਪਣਾ ਨਾਮ ਅਤੇ ਪਿੰਡ ਦਰਜ ਕਰੋ।',
    apiUnavailable: 'ਸੇਵਾ ਨਾਲ ਜੁੜਿਆ ਨਹੀਂ ਜਾ ਸਕਿਆ। ਇੰਟਰਨੈੱਟ ਜਾਂ ਸਰਵਰ ਜਾਂਚ ਕੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
    listingLoadError: 'ਤੁਹਾਡੀਆਂ ਲਿਸਟਿੰਗਾਂ ਲੋਡ ਨਹੀਂ ਹੋ ਸਕੀਆਂ। ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
    listingSaveError: 'ਲਿਸਟਿੰਗ ਸੰਭਾਲੀ ਨਹੀਂ ਜਾ ਸਕੀ। ਆਪਣਾ ਇੰਟਰਨੈੱਟ ਜਾਂਚ ਕੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
    listingDeleteError: 'ਡਰਾਫਟ ਮਿਟਾਇਆ ਨਹੀਂ ਜਾ ਸਕਿਆ। ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
    retry: 'ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ',
    loading: 'ਲੋਡ ਹੋ ਰਿਹਾ ਹੈ…',
    termsNotice: 'ਵਰਤੋਂ ਦੀਆਂ ਸ਼ਰਤਾਂ ਅਗਲੇ ਪੜਾਅ ਵਿੱਚ ਉਪਲਬਧ ਹੋਣਗੀਆਂ।',
    privacyNotice: 'ਪਰਦੇਦਾਰੀ ਨੀਤੀ ਅਗਲੇ ਪੜਾਅ ਵਿੱਚ ਉਪਲਬਧ ਹੋਵੇਗੀ।',
  },
  hi: {
    brandLabel: 'Kissan Sewa का मुख्य पृष्ठ',
    languageLabel: 'भाषा चुनें',
    eyebrow: 'किसानों के लिए आसान सेवा',
    title: 'अपने पास कृषि उपकरण खोजें',
    description: 'खेती के काम के लिए उपकरण खोजें, किराया देखें और बुकिंग का अनुरोध करें—सब एक ही जगह।',
    nearby: 'आस-पास के कृषि उपकरण',
    trusted: 'जाँची हुई लिस्टिंग',
    clearPricing: 'साफ़ प्रति घंटे का किराया',
    benefitsLabel: 'सेवा के फायदे',
    getStartedLabel: 'शुरू करें',
    illustrationDescription: 'खेतों में हरी कृषि मशीनरी',
    artCaption: 'गाँव की मशीनें, अब आसानी से उपलब्ध',
    login: 'मोबाइल नंबर से आगे बढ़ें',
    adminLogin: 'एडमिन लॉगिन',
    adminLoginTitle: 'एडमिन के रूप में लॉगिन करें',
    adminLoginSubtitle: 'लिस्ट किए गए उपकरणों की जाँच के लिए अपना एडमिन ईमेल और पासवर्ड दर्ज करें।',
    adminEmailLabel: 'एडमिन ईमेल',
    adminPasswordLabel: 'पासवर्ड',
    adminSignIn: 'लॉगिन करें',
    adminLoginError: 'ईमेल या पासवर्ड सही नहीं है, या एडमिन लॉगिन सेट नहीं है।',
    adminSignOut: 'लॉगआउट',
    adminMenuLabel: 'एडमिन मेनू',
    adminMenuListings: 'लिस्टिंग',
    adminMenuUsers: 'यूज़र',
    adminMenuSettings: 'सेटिंग्स',
    adminMenuSignOutError: 'लॉगआउट नहीं हो सका। फिर कोशिश करें।',
    adminUsersTitle: 'यूज़र',
    adminUsersSubtitle: 'Kissan Sewa पर पंजीकृत सदस्य खातों को देखें।',
    adminUsersEmpty: 'अभी कोई सदस्य खाता नहीं है।',
    adminUsersLoadError: 'यूज़र लोड नहीं हो सके। फिर लॉगिन करें या दोबारा कोशिश करें।',
    adminUsersAccessDenied: 'आपको यूज़र देखने की अनुमति नहीं है।',
    adminUserNoName: 'नाम उपलब्ध नहीं',
    adminUserVerification: 'सत्यापन',
    adminUserJoined: 'जुड़े',
    userStatusActive: 'सक्रिय',
    userStatusSuspended: 'निलंबित',
    userStatusClosed: 'बंद',
    userVerificationUnverified: 'सत्यापित नहीं',
    userVerificationPending: 'सत्यापन बाकी',
    userVerificationVerified: 'सत्यापित',
    userVerificationRejected: 'अस्वीकृत',
    adminSettingsTitle: 'सेटिंग्स',
    adminSettingsSubtitle: 'ऐप की उपलब्धता और उपकरण कमीशन नियंत्रित करें।',
    adminSettingsLoadError: 'एडमिन सेटिंग्स लोड नहीं हो सकीं। फिर लॉगिन करें या दोबारा कोशिश करें।',
    adminSettingsSaveError: 'सेटिंग सेव नहीं हो सकी। फिर कोशिश करें।',
    adminAvailabilityTitle: 'ऐप की उपलब्धता',
    adminAvailabilityDescription: 'ऑफ़लाइन करने पर गैर-एडमिन लोगों को रखरखाव पेज दिखेगा।',
    adminApplicationOnline: 'ऑनलाइन',
    adminApplicationOffline: 'ऑफ़लाइन',
    adminOfflineNotice: 'सार्वजनिक ऐप बंद है। एडमिन पेज उपलब्ध रहेंगे।',
    adminSetOnline: 'ऐप ऑनलाइन करें',
    adminSetOffline: 'ऐप ऑफ़लाइन करें',
    adminCommissionTitle: 'उपकरण के प्रकार के अनुसार कमीशन',
    adminCommissionDescription: 'हर उपकरण प्रकार के लिए किराये की राशि का प्रतिशत सेट करें।',
    adminCommissionUnit: 'किराये की राशि पर',
    adminCommissionPercent: 'कमीशन',
    adminSaveCommission: 'कमीशन सेव करें',
    adminCommissionEmpty: 'कमीशन सेट करने के लिए पहले एक उपकरण लिस्ट करें।',
    adminCommissionValidation: 'कमीशन 0 से 100 प्रतिशत के बीच दर्ज करें।',
    maintenanceTitle: 'सेवा कुछ समय के लिए उपलब्ध नहीं है',
    maintenanceMessage: 'हम Kissan Sewa का रखरखाव कर रहे हैं। कृपया थोड़ी देर बाद फिर कोशिश करें।',
    maintenanceRetry: 'फिर जाँचें',
    maintenanceStatusError: 'सेवा की स्थिति नहीं जाँची जा सकी। इंटरनेट जाँचकर फिर कोशिश करें।',
    reviewQueueTitle: 'जाँच के लिए उपकरण',
    reviewQueueSubtitle: 'किराये के लिए दिखाने से पहले नई लिस्टिंग की जाँच करें।',
    reviewQueueLoadError: 'जाँच वाली लिस्टिंग लोड नहीं हो सकीं। फिर लॉगिन करें या दोबारा कोशिश करें।',
    reviewQueueEmpty: 'जाँच के लिए कोई लिस्टिंग नहीं है।',
    reviewPendingTab: 'जाँच बाकी',
    reviewApprovedTab: 'मंज़ूर की गई',
    approvedQueueTitle: 'मंज़ूर किए गए उपकरण',
    approvedQueueSubtitle: 'जाँच के बाद इन उपकरणों को किराये के लिए मंज़ूरी मिली है।',
    approvedQueueLoadError: 'मंज़ूर लिस्टिंग लोड नहीं हो सकीं। फिर लॉगिन करें या दोबारा कोशिश करें।',
    approvedQueueEmpty: 'अभी कोई लिस्टिंग मंज़ूर नहीं हुई है।',
    reviewOwner: 'मालिक',
    reviewApprove: 'मंज़ूर करें',
    reviewReject: 'अस्वीकार करें',
    confirmApproveTitle: 'लिस्टिंग मंज़ूर करें?',
    confirmApproveMessage: 'मंज़ूरी के बाद यह उपकरण किराये के लिए दिखेगा।',
    confirmRejectTitle: 'लिस्टिंग अस्वीकार करें?',
    confirmRejectMessage: 'अस्वीकार करने का कारण मालिक को दिखाया जाएगा।',
    confirmApprove: 'हाँ, मंज़ूर करें',
    reviewRejectReason: 'अस्वीकार करने का कारण',
    reviewRejectPlaceholder: 'मालिक को बताएँ कि लिस्टिंग क्यों अस्वीकार की गई।',
    reviewCancel: 'वापस',
    reviewConfirmReject: 'अस्वीकृति की पुष्टि करें',
    reviewAccessDenied: 'आपको लिस्टिंग की जाँच करने की अनुमति नहीं है।',
    reviewActionError: 'निर्णय सेव नहीं हो सका। फिर कोशिश करें।',
    register: 'नया खाता बनाएँ',
    termsLead: 'आगे बढ़कर आप सहमत हैं',
    terms: 'उपयोग की शर्तों',
    and: 'और',
    privacy: 'गोपनीयता नीति',
    phoneSignupTitle: 'अपना मोबाइल नंबर दर्ज करें',
    phoneLoginTitle: 'वापस आने के लिए नंबर दर्ज करें',
    phoneDescription: 'हम आपके नंबर की पुष्टि करेंगे। पासवर्ड की ज़रूरत नहीं।',
    mobileLabel: 'मोबाइल नंबर',
    countryCodeLabel: 'भारत का देश कोड',
    phoneHelp: 'डेमो: कोई भी 10 अंकों का नंबर चलेगा। SMS नहीं भेजा जाएगा।',
    continue: 'आगे बढ़ें',
    existingAccount: 'क्या आपका पहले से खाता है?',
    newAccount: 'Kissan Sewa पर नए हैं?',
    switchToLogin: 'लॉग इन करें',
    switchToSignup: 'खाता बनाएँ',
    otpTitle: 'नंबर की पुष्टि करें',
    otpHelp: 'इस नंबर के लिए 6 अंकों का कोड दर्ज करें:',
    otpLabel: '6 अंकों का OTP कोड',
    demoOtpHint: 'डेमो: कोई भी 6 अंक काम करेंगे। SMS नहीं भेजा जाएगा।',
    verifyOtp: 'पुष्टि करें',
    changePhone: 'नंबर बदलें',
    profileTitle: 'आपका नाम क्या है?',
    profileSubtitle: 'बस दो छोटी जानकारी, ताकि आस-पास के उपकरण दिखा सकें।',
    nameLabel: 'आपका नाम',
    villageLabel: 'गाँव',
    villagePlaceholder: 'अपने गाँव का नाम लिखें',
    finishSignup: 'खाता पूरा करें',
    successSignupTitle: 'आपका खाता तैयार है!',
    successLoginTitle: 'आप लॉग इन हो गए हैं!',
    successMessage: 'आपका खाता सर्वर पर सेव हुआ है। OTP की पुष्टि अभी डेमो है।',
    continueToMarketplace: 'आगे बढ़ें',
    dashboardEyebrow: 'किसान सेवा',
    profilePageTitle: 'प्रोफ़ाइल',
    profilePageSubtitle: 'अपने खाते में दिखने वाला नाम अपडेट करें।',
    profileSaved: 'आपकी प्रोफ़ाइल अपडेट हो गई है।',
    userGreeting: 'नमस्ते',
    userGreetingFallback: 'दोस्त',
    userSignOut: 'लॉगआउट',
    userSignOutError: 'लॉगआउट नहीं हो सका। फिर कोशिश करें।',
    userMenuLabel: 'उपयोगकर्ता मेनू',
    userMenuOpen: 'मेनू खोलें',
    userMenuClose: 'मेनू बंद करें',
    userMenuButtonLabel: 'मेनू',
    userMenuDashboard: 'डैशबोर्ड',
    userBookings: 'मेरी बुकिंग',
    userListings: 'मेरी लिस्टिंग',
    userBookingsSubtitle: 'अपनी बुकिंग अनुरोधों की स्थिति देखें और अपने उपकरण के अनुरोधों का जवाब दें।',
    bookingRequestLabel: 'बुकिंग का अनुरोध करें',
    bookingStartLabel: 'शुरुआत की तारीख और समय',
    bookingEndLabel: 'समाप्ति की तारीख और समय',
    bookingDriverMode: 'चलाने का विकल्प',
    bookingWithDriverOption: 'ड्राइवर के साथ',
    bookingSelfDriveOption: 'किरायेदार खुद चलाएगा',
    bookingHandoverMode: 'उपकरण पाने का तरीका',
    bookingDeliveryOption: 'मालिक पहुँचाएगा',
    bookingPickupOption: 'मालिक से लेना',
    bookingMinimumHours: 'कम-से-कम किराये के घंटे',
    bookingDurationError: 'चुना गया समय न्यूनतम किराये की अवधि से कम है।',
    bookingSubmit: 'अनुरोध भेजें',
    bookingSubmitError: 'बुकिंग अनुरोध नहीं भेजा जा सका। फिर कोशिश करें।',
    bookingTimeUnavailable: 'इस समय उपकरण उपलब्ध नहीं है। कोई और समय चुनें।',
    bookingSignInPrompt: 'बुकिंग अनुरोध करने के लिए पहले साइन इन करें।',
    bookingFlowNote: 'बुकिंग मालिक की मंज़ूरी के बाद पक्की होगी। इस चरण में ऑनलाइन भुगतान नहीं लिया जाता।',
    bookingMineTab: 'मेरे अनुरोध',
    bookingIncomingTab: 'मेरे उपकरण के अनुरोध',
    bookingStatusRequested: 'मंज़ूरी की प्रतीक्षा',
    bookingStatusConfirmed: 'मंज़ूर',
    bookingStatusRejected: 'अस्वीकृत',
    bookingStatusCancelled: 'रद्द',
    bookingStatusOther: 'स्थिति',
    bookingEstimatedTotal: 'अनुमानित कुल',
    bookingReference: 'बुकिंग नंबर',
    bookingOwner: 'उपकरण का मालिक',
    bookingRenter: 'अनुरोध करने वाला',
    bookingApprove: 'मंज़ूर करें',
    bookingReject: 'अस्वीकार करें',
    bookingCancelRequest: 'अनुरोध वापस लें',
    bookingMineEmpty: 'आपने अभी कोई बुकिंग अनुरोध नहीं भेजा है।',
    bookingIncomingEmpty: 'आपके उपकरण के लिए अभी कोई अनुरोध नहीं आया है।',
    bookingsLoadError: 'बुकिंग लोड नहीं हो सकीं। फिर कोशिश करें।',
    bookingActionError: 'बुकिंग अपडेट नहीं हो सकी। फिर कोशिश करें।',
    userProfileLoadError: 'आपकी जानकारी लोड नहीं हो सकी। फिर कोशिश करें।',
    userProfile: 'प्रोफ़ाइल',
    userNameLabel: 'आपका नाम',
    userSaveName: 'नाम सेव करें',
    userNameRequired: 'कृपया अपना नाम दर्ज करें।',
    userNameUpdateError: 'नाम अपडेट नहीं हो सका। फिर कोशिश करें।',
    dashboardTitle: 'आप क्या करना चाहते हैं?',
    dashboardSubtitle: 'किराये पर उपकरण लें या अपना उपकरण किराये पर दें—दोनों विकल्प आपके लिए हैं।',
    hireOption: 'किराये पर लें',
    hireOptionDescription: 'खेती के काम के लिए आस-पास के उपकरण खोजें।',
    listOption: 'किराये के लिए सूची बनाएँ',
    listOptionDescription: 'अपने उपकरण की जानकारी दें और किराये के अनुरोध पाएँ।',
    browseEquipment: 'उपकरण खोजें',
    addEquipment: 'उपकरण जोड़ें',
    yourListings: 'आपकी लिस्टिंग',
    noListings: 'आपने अभी कोई उपकरण सूचीबद्ध नहीं किया है। शुरू करने के लिए पहला उपकरण जोड़ें।',
    startListing: 'पहला उपकरण सूचीबद्ध करें',
    continueDraft: 'ड्राफ़्ट जारी रखें',
    updateListing: 'लिस्टिंग में बदलाव करें',
    deleteDraft: 'ड्राफ़्ट हटाएँ',
    deleteDraftConfirmation: 'क्या आप यह ड्राफ़्ट हटाना चाहते हैं? इसे वापस नहीं लाया जा सकता।',
    listingStatusDraft: 'ड्राफ़्ट',
    listingStatusReview: 'जाँच जारी',
    listingStatusVerified: 'सत्यापित',
    listingStatusRejected: 'अस्वीकृत',
    listingStatusChangesRequested: 'सुधार ज़रूरी',
    listingStatusUnknown: 'स्थिति उपलब्ध नहीं',
    pendingReviewMessage: 'एडमिन की जाँच और मंज़ूरी के बाद लिस्टिंग की स्थिति “सत्यापित” हो जाएगी।',
    untitledListing: 'बिना नाम का उपकरण',
    hour: 'घंटा',
    backToDashboard: 'विकल्पों पर वापस जाएँ',
    listingTitle: 'अपना उपकरण किराये के लिए सूचीबद्ध करें',
    listingSubtitle: 'उपकरण की जानकारी भरें। इसे ड्राफ़्ट के रूप में सेव करें या जाँच के लिए भेजें।',
    equipmentDetails: 'उपकरण की जानकारी',
    equipmentTypeLabel: 'उपकरण का प्रकार',
    equipmentTypePlaceholder: 'जैसे ट्रैक्टर, रोटावेटर',
    equipmentNameLabel: 'उपकरण का नाम',
    equipmentNamePlaceholder: 'जैसे मेरा ट्रैक्टर',
    brandModelLabel: 'कंपनी और मॉडल',
    yearLabel: 'निर्माण वर्ष',
    horsepowerLabel: 'हॉर्सपावर (HP)',
    descriptionLabel: 'अन्य जानकारी',
    availabilityLabel: 'किस दिन और समय उपलब्ध है?',
    availabilityPlaceholder: 'जैसे रोज़ सुबह 8 से शाम 6 बजे तक',
    rentalDetails: 'किराये की जानकारी',
    hourlyRateLabel: 'प्रति घंटे का किराया',
    minimumHoursLabel: 'कम-से-कम घंटे',
    rentalOptions: 'किराये के विकल्प',
    withDriverLabel: 'ड्राइवर के साथ',
    selfDriveLabel: 'किरायेदार खुद चला सकता है',
    handoverOptions: 'उपकरण कैसे मिलेगा?',
    deliveryLabel: 'मैं पहुँचाकर दे सकता/सकती हूँ',
    pickupLabel: 'किरायेदार मुझसे ले सकता है',
    photosLabel: 'उपकरण की तस्वीरें',
    photosHint: 'जाँच के लिए कम-से-कम 1 और अधिकतम 3 तस्वीरें जोड़ें। तस्वीरें छोटी करके इस डिवाइस पर सेव होंगी।',
    addPhotos: 'तस्वीरें चुनें',
    equipmentPhotoAlt: 'सूचीबद्ध उपकरण की तस्वीर',
    removePhoto: 'तस्वीर हटाएँ',
    saveDraftLabel: 'ड्राफ़्ट सेव करें',
    sendForReviewLabel: 'जाँच के लिए भेजें',
    reviewBeforePublish: 'जाँच पूरी होने के बाद ही उपकरण किराये के लिए दिखेगा।',
    listingValidationError: 'जाँच के लिए भेजने से पहले उपकरण का प्रकार, नाम, गाँव, नक्शे का पिन, किराया, तस्वीर और किराये के विकल्प भरें।',
    photoError: 'अधिकतम 3 तस्वीरें चुनें। केवल तस्वीरें चुनें और फिर कोशिश करें।',
    draftNotFound: 'यह ड्राफ़्ट नहीं मिला। अपनी लिस्टिंग से इसे फिर खोलें।',
    listingLocationTitle: 'उपकरण का नक्शे पर स्थान',
    listingLocationHint: 'नक्शे पर टैप करें या पिन खींचकर उपकरण का स्थान चुनें।',
    locationVisibilityNotice: 'यह पिन उपकरण खोजने वाले सभी लोगों को नक्शे पर दिखेगा। गोपनीयता के लिए मिलने की सुरक्षित जगह चुनें।',
    mapPickerLabel: 'उपकरण का स्थान चुनने के लिए नक्शा',
    useMyLocation: 'मेरी मौजूदा जगह इस्तेमाल करें',
    locationSelected: 'नक्शे पर पिन चुन लिया गया है।',
    locationPermissionError: 'मौजूदा जगह नहीं मिल सकी। अनुमति दें या नक्शे पर पिन खींचें।',
    locationUnavailable: 'इस डिवाइस पर स्थान की सुविधा उपलब्ध नहीं है। नक्शे पर पिन चुनें।',
    locationRequired: 'उपकरण किराये के लिए भेजने से पहले नक्शे पर स्थान चुनें।',
    locationSaveError: 'नक्शे का स्थान सेव नहीं हो सका। फिर कोशिश करें।',
    addressSearchLabel: 'पता खोजें',
    addressSearchPlaceholder: 'गाँव, पता या जगह लिखें',
    addressSearchLoading: 'पते खोज रहे हैं…',
    addressSearchError: 'पते की खोज अभी उपलब्ध नहीं है। नक्शे पर पिन चुनें।',
    addressSearchEmpty: 'कोई सुझाव नहीं मिला। नक्शे पर पिन चुनें।',
    addressSearchAttribution: 'सुझाव Photon और OpenStreetMap से हैं; खोज का पता उस सेवा को भेजा जाता है।',
    saveMapLocation: 'स्थान सेव करें',
    setMapLocation: 'नक्शे पर पिन जोड़ें',
    updateMapLocation: 'नक्शे का पिन बदलें',
    hireTitle: 'किराये के लिए उपकरण खोजें',
    hireSubtitle: 'आस-पास के स्वीकृत उपकरण नक्शे और सूची में देखें।',
    hireSearchLabel: 'उपकरण या क्षेत्र खोजें',
    hireSearchPlaceholder: 'उपकरण का नाम या गाँव लिखें',
    hireRadiusLabel: 'खोज की दूरी',
    hireAnyDistance: 'कोई भी दूरी',
    hireLocationLoading: 'आस-पास के उपकरण दिखाने के लिए आपकी मौजूदा लोकेशन खोज रहे हैं…',
    hireLocationUnavailable: 'लोकेशन नहीं मिली, इसलिए दूरी के अनुसार छँटाई बंद है। नाम या क्षेत्र से खोज जारी रखें।',
    hireLocationReady: 'लिस्टिंग चुनी हुई दूरी के अनुसार छाँटी जा रही हैं। खोज बढ़ाने के लिए दूरी बदलें।',
    hireYouAreHere: 'आपकी मौजूदा लोकेशन',
    hireMapTitle: 'उपकरण का नक्शा',
    hireResultCount: 'उपकरण',
    hireListingsWithoutLocation: 'लिस्टिंग में पिन नहीं है, इसलिए उनकी दूरी नहीं जाँची जा सकती।',
    hireResultsTitle: 'उपलब्ध उपकरण',
    hireNoListings: 'अभी किराये के लिए कोई स्वीकृत उपकरण नहीं है।',
    hireNoMatchingListings: 'इस खोज या दूरी में कोई उपकरण नहीं मिला। खोज बदलें या दूरी बढ़ाएँ।',
    hireLoadError: 'किराये के उपकरण लोड नहीं हो सके। फिर कोशिश करें।',
    showOnMap: 'नक्शे पर देखें',
    mapLocationPending: 'नक्शे का पिन बाकी है',
    back: 'वापस',
    phoneError: 'कृपया 10 अंकों का मोबाइल नंबर दर्ज करें।',
    otpError: 'कृपया 6 अंकों का कोड दर्ज करें।',
    profileError: 'कृपया अपना नाम और गाँव दर्ज करें।',
    apiUnavailable: 'सेवा से जुड़ नहीं पाए। इंटरनेट या सर्वर जाँचकर फिर कोशिश करें।',
    listingLoadError: 'आपकी लिस्टिंग लोड नहीं हो सकीं। फिर कोशिश करें।',
    listingSaveError: 'लिस्टिंग सेव नहीं हो सकी। इंटरनेट जाँचकर फिर कोशिश करें।',
    listingDeleteError: 'ड्राफ़्ट हटाया नहीं जा सका। फिर कोशिश करें।',
    retry: 'फिर कोशिश करें',
    loading: 'लोड हो रहा है…',
    termsNotice: 'उपयोग की शर्तें अगले चरण में उपलब्ध होंगी।',
    privacyNotice: 'गोपनीयता नीति अगले चरण में उपलब्ध होगी।',
  },
  en: {
    brandLabel: 'Kissan Sewa home',
    languageLabel: 'Choose language',
    eyebrow: 'A simpler way for farmers',
    title: 'Find farm equipment near you',
    description: 'Find equipment for your farm work, compare rental rates and request a booking—all in one place.',
    nearby: 'Equipment near your village',
    trusted: 'Reviewed listings',
    clearPricing: 'Clear hourly pricing',
    benefitsLabel: 'Marketplace benefits',
    getStartedLabel: 'Get started',
    illustrationDescription: 'Green farm equipment beside fields',
    artCaption: 'Local equipment, within easy reach',
    login: 'Continue with mobile number',
    adminLogin: 'Admin sign in',
    adminLoginTitle: 'Admin sign in',
    adminLoginSubtitle: 'Enter your administrator email and password to review equipment listings.',
    adminEmailLabel: 'Admin email',
    adminPasswordLabel: 'Password',
    adminSignIn: 'Sign in',
    adminLoginError: 'The email or password is incorrect, or admin sign-in is not configured.',
    adminSignOut: 'Sign out',
    adminMenuLabel: 'Admin menu',
    adminMenuListings: 'Listings',
    adminMenuUsers: 'Users',
    adminMenuSettings: 'Settings',
    adminMenuSignOutError: 'Could not sign out. Please try again.',
    adminUsersTitle: 'Users',
    adminUsersSubtitle: 'View member accounts registered with Kissan Sewa.',
    adminUsersEmpty: 'There are no member accounts yet.',
    adminUsersLoadError: 'Could not load users. Sign in again or retry.',
    adminUsersAccessDenied: 'You do not have permission to view users.',
    adminUserNoName: 'Name not provided',
    adminUserVerification: 'Verification',
    adminUserJoined: 'Joined',
    userStatusActive: 'Active',
    userStatusSuspended: 'Suspended',
    userStatusClosed: 'Closed',
    userVerificationUnverified: 'Unverified',
    userVerificationPending: 'Pending',
    userVerificationVerified: 'Verified',
    userVerificationRejected: 'Rejected',
    adminSettingsTitle: 'Settings',
    adminSettingsSubtitle: 'Manage application availability and equipment commissions.',
    adminSettingsLoadError: 'Could not load admin settings. Sign in again or retry.',
    adminSettingsSaveError: 'Could not save this setting. Please try again.',
    adminAvailabilityTitle: 'Application availability',
    adminAvailabilityDescription: 'Offline mode shows a maintenance page to non-admin visitors.',
    adminApplicationOnline: 'Online',
    adminApplicationOffline: 'Offline',
    adminOfflineNotice: 'The public app is offline. Admin pages remain available.',
    adminSetOnline: 'Set app online',
    adminSetOffline: 'Set app offline',
    adminCommissionTitle: 'Commission by equipment type',
    adminCommissionDescription: 'Set the percentage of rental amount for each equipment type.',
    adminCommissionUnit: 'Of the rental amount',
    adminCommissionPercent: 'Commission',
    adminSaveCommission: 'Save commission',
    adminCommissionEmpty: 'Create an equipment listing before setting its commission.',
    adminCommissionValidation: 'Enter a commission between 0 and 100 percent.',
    maintenanceTitle: 'Service is temporarily unavailable',
    maintenanceMessage: 'Kissan Sewa is under maintenance. Please check back in a little while.',
    maintenanceRetry: 'Check again',
    maintenanceStatusError: 'Could not check the service status. Check your connection and retry.',
    reviewQueueTitle: 'Equipment awaiting review',
    reviewQueueSubtitle: 'Review new listings before they appear for rent.',
    reviewQueueLoadError: 'Could not load listings for review. Sign in again or retry.',
    reviewQueueEmpty: 'There are no listings waiting for review.',
    reviewPendingTab: 'Pending',
    reviewApprovedTab: 'Approved',
    approvedQueueTitle: 'Approved equipment',
    approvedQueueSubtitle: 'These listings passed review and were approved for rent.',
    approvedQueueLoadError: 'Could not load approved listings. Sign in again or retry.',
    approvedQueueEmpty: 'No listings have been approved yet.',
    reviewOwner: 'Owner',
    reviewApprove: 'Approve',
    reviewReject: 'Reject',
    confirmApproveTitle: 'Approve this listing?',
    confirmApproveMessage: 'Once approved, this equipment will be shown as available for rent.',
    confirmRejectTitle: 'Reject this listing?',
    confirmRejectMessage: 'The rejection reason will be shared with the owner.',
    confirmApprove: 'Yes, approve',
    reviewRejectReason: 'Reason for rejection',
    reviewRejectPlaceholder: 'Tell the owner why this listing is being rejected.',
    reviewCancel: 'Cancel',
    reviewConfirmReject: 'Confirm rejection',
    reviewAccessDenied: 'You do not have permission to review listings.',
    reviewActionError: 'The decision could not be saved. Please try again.',
    register: 'Create a new account',
    termsLead: 'By continuing, you agree to our',
    terms: 'Terms of Use',
    and: 'and',
    privacy: 'Privacy Policy',
    phoneSignupTitle: 'Enter your mobile number',
    phoneLoginTitle: 'Enter your number to log in',
    phoneDescription: 'We’ll verify your number. No password needed.',
    mobileLabel: 'Mobile number',
    countryCodeLabel: 'India country code',
    phoneHelp: 'Demo: any 10 digits work. No SMS is sent.',
    continue: 'Continue',
    existingAccount: 'Already have an account?',
    newAccount: 'New to Kissan Sewa?',
    switchToLogin: 'Log in',
    switchToSignup: 'Create an account',
    otpTitle: 'Verify your number',
    otpHelp: 'Enter the 6-digit code for:',
    otpLabel: '6-digit OTP code',
    demoOtpHint: 'Demo only: any 6 digits work. No SMS is sent.',
    verifyOtp: 'Verify and continue',
    changePhone: 'Change number',
    profileTitle: 'What should we call you?',
    profileSubtitle: 'Just two quick details so we can show equipment near you.',
    nameLabel: 'Your name',
    villageLabel: 'Village',
    villagePlaceholder: 'Enter your village name',
    finishSignup: 'Finish creating account',
    successSignupTitle: 'Your account is ready!',
    successLoginTitle: 'You’re logged in!',
    successMessage: 'Your account is saved on the server. OTP verification is still demo-only.',
    continueToMarketplace: 'Continue',
    dashboardEyebrow: 'Kissan Sewa',
    profilePageTitle: 'Profile',
    profilePageSubtitle: 'Update the name shown on your account.',
    profileSaved: 'Your profile has been updated.',
    userGreeting: 'Hi',
    userGreetingFallback: 'there',
    userSignOut: 'Logout',
    userSignOutError: 'Could not sign out. Please try again.',
    userMenuLabel: 'User menu',
    userMenuOpen: 'Open menu',
    userMenuClose: 'Close menu',
    userMenuButtonLabel: 'Menu',
    userMenuDashboard: 'Dashboard',
    userBookings: 'My Bookings',
    userListings: 'My Listings',
    userBookingsSubtitle: 'Track your requests and respond to requests for your equipment.',
    bookingRequestLabel: 'Request booking',
    bookingStartLabel: 'Start date and time',
    bookingEndLabel: 'End date and time',
    bookingDriverMode: 'Operating option',
    bookingWithDriverOption: 'With a driver',
    bookingSelfDriveOption: 'Renter operates it',
    bookingHandoverMode: 'Equipment handover',
    bookingDeliveryOption: 'Owner delivers it',
    bookingPickupOption: 'Renter picks it up',
    bookingMinimumHours: 'Minimum rental hours',
    bookingDurationError: 'The selected time is shorter than the minimum rental duration.',
    bookingSubmit: 'Send booking request',
    bookingSubmitError: 'Could not send the booking request. Please try again.',
    bookingTimeUnavailable: 'This equipment is unavailable at that time. Choose another time.',
    bookingSignInPrompt: 'Sign in before requesting a booking.',
    bookingFlowNote: 'The booking is confirmed after owner approval. Online payment is not collected in this phase.',
    bookingMineTab: 'My requests',
    bookingIncomingTab: 'Requests for my equipment',
    bookingStatusRequested: 'Awaiting approval',
    bookingStatusConfirmed: 'Approved',
    bookingStatusRejected: 'Declined',
    bookingStatusCancelled: 'Cancelled',
    bookingStatusOther: 'Status',
    bookingEstimatedTotal: 'Estimated total',
    bookingReference: 'Booking reference',
    bookingOwner: 'Equipment owner',
    bookingRenter: 'Requested by',
    bookingApprove: 'Approve',
    bookingReject: 'Decline',
    bookingCancelRequest: 'Cancel request',
    bookingMineEmpty: 'You haven’t sent any booking requests yet.',
    bookingIncomingEmpty: 'There are no requests for your equipment yet.',
    bookingsLoadError: 'Could not load bookings. Please try again.',
    bookingActionError: 'Could not update the booking. Please try again.',
    userProfileLoadError: 'Could not load your account details. Please retry.',
    userProfile: 'Profile',
    userNameLabel: 'Your name',
    userSaveName: 'Save name',
    userNameRequired: 'Enter your name to continue.',
    userNameUpdateError: 'Could not update your name. Please try again.',
    dashboardTitle: 'What would you like to do?',
    dashboardSubtitle: 'Rent equipment for your farm or list equipment you own—both options are available to you.',
    hireOption: 'Hire equipment',
    hireOptionDescription: 'Find nearby equipment for your farm work.',
    listOption: 'List equipment',
    listOptionDescription: 'Add your equipment details and receive rental requests.',
    browseEquipment: 'Find equipment',
    addEquipment: 'Add equipment',
    yourListings: 'Your listings',
    noListings: 'You haven’t listed any equipment yet. Add your first item to get started.',
    startListing: 'List your first item',
    continueDraft: 'Continue draft',
    updateListing: 'Update listing',
    deleteDraft: 'Delete draft',
    deleteDraftConfirmation: 'Delete this draft? This cannot be undone.',
    listingStatusDraft: 'Draft',
    listingStatusReview: 'Under review',
    listingStatusVerified: 'Verified',
    listingStatusRejected: 'Rejected',
    listingStatusChangesRequested: 'Changes requested',
    listingStatusUnknown: 'Status unavailable',
    pendingReviewMessage: 'After admin review and approval, this listing’s status will change to Verified.',
    untitledListing: 'Untitled equipment',
    hour: 'hour',
    backToDashboard: 'Back to choices',
    listingTitle: 'List your equipment for rent',
    listingSubtitle: 'Add your equipment details. Save a draft or send it for review.',
    equipmentDetails: 'Equipment details',
    equipmentTypeLabel: 'Equipment type',
    equipmentTypePlaceholder: 'For example, tractor, rotavator',
    equipmentNameLabel: 'Equipment name',
    equipmentNamePlaceholder: 'For example, My tractor',
    brandModelLabel: 'Make and model',
    yearLabel: 'Year of manufacture',
    horsepowerLabel: 'Horsepower (HP)',
    descriptionLabel: 'Additional details',
    availabilityLabel: 'Available days and hours',
    availabilityPlaceholder: 'For example, daily from 8 am to 6 pm',
    rentalDetails: 'Rental details',
    hourlyRateLabel: 'Hourly rental rate',
    minimumHoursLabel: 'Minimum hours',
    rentalOptions: 'Rental options',
    withDriverLabel: 'With a driver',
    selfDriveLabel: 'Renter can operate it',
    handoverOptions: 'How will renters get the equipment?',
    deliveryLabel: 'I can deliver it',
    pickupLabel: 'Renter can pick it up',
    photosLabel: 'Equipment photos',
    photosHint: 'Add at least 1 and up to 3 photos for review. Images are resized and saved on this device.',
    addPhotos: 'Choose photos',
    equipmentPhotoAlt: 'Photo of listed equipment',
    removePhoto: 'Remove photo',
    saveDraftLabel: 'Save draft',
    sendForReviewLabel: 'Send for review',
    reviewBeforePublish: 'Equipment will appear for rent after it passes review.',
    listingValidationError: 'Enter the equipment type, name, village, map pin, rental rate, at least one photo, and rental options before sending for review.',
    photoError: 'Choose up to 3 image files and try again.',
    draftNotFound: 'This draft could not be found. Open it again from your listings.',
    listingLocationTitle: 'Equipment map location',
    listingLocationHint: 'Tap the map or drag the pin to choose where the equipment is located.',
    locationVisibilityNotice: 'This pin is visible on the public equipment map. Choose a safe meeting point if you do not want to share a precise home location.',
    mapPickerLabel: 'Map for choosing the equipment location',
    useMyLocation: 'Use my current location',
    locationSelected: 'Map pin selected.',
    locationPermissionError: 'Could not get your current location. Allow location access or place the pin on the map.',
    locationUnavailable: 'Location is not available on this device. Place the pin on the map.',
    locationRequired: 'Choose a map location before sending this equipment for review.',
    locationSaveError: 'Could not save the map location. Please try again.',
    addressSearchLabel: 'Search address',
    addressSearchPlaceholder: 'Enter a village, address or place',
    addressSearchLoading: 'Searching addresses…',
    addressSearchError: 'Address search is unavailable right now. Place the pin on the map instead.',
    addressSearchEmpty: 'No suggestions found. Place the pin on the map instead.',
    addressSearchAttribution: 'Suggestions use Photon and OpenStreetMap. Search text is sent to that service.',
    saveMapLocation: 'Save location',
    setMapLocation: 'Add map pin',
    updateMapLocation: 'Update map pin',
    hireTitle: 'Find equipment to hire',
    hireSubtitle: 'Browse approved equipment on the map and in the list, starting with what is nearby.',
    hireSearchLabel: 'Search equipment or area',
    hireSearchPlaceholder: 'Enter an equipment name or area',
    hireRadiusLabel: 'Search radius',
    hireAnyDistance: 'Any distance',
    hireLocationLoading: 'Getting your current location to find nearby equipment…',
    hireLocationUnavailable: 'Could not access your location, so distance filtering is off. You can still search by equipment name or area.',
    hireLocationReady: 'Listings are filtered by the selected radius. Change it to expand your search.',
    hireYouAreHere: 'Your current location',
    hireMapTitle: 'Equipment map',
    hireResultCount: 'items',
    hireListingsWithoutLocation: 'listings have no map pin, so their distance cannot be checked.',
    hireResultsTitle: 'Available equipment',
    hireNoListings: 'There is no approved equipment available to hire right now.',
    hireNoMatchingListings: 'No equipment matches this search or radius. Try another term or expand the radius.',
    hireLoadError: 'Could not load equipment for hire. Please try again.',
    showOnMap: 'Show on map',
    mapLocationPending: 'Map pin not added',
    back: 'Back',
    phoneError: 'Enter a 10-digit mobile number to continue.',
    otpError: 'Enter any 6-digit code to continue.',
    profileError: 'Enter your name and village to finish setup.',
    apiUnavailable: 'Could not connect to the service. Check your internet connection or server and try again.',
    listingLoadError: 'Your listings could not be loaded. Please try again.',
    listingSaveError: 'The listing could not be saved. Check your connection and try again.',
    listingDeleteError: 'The draft could not be deleted. Please try again.',
    retry: 'Retry',
    loading: 'Loading…',
    termsNotice: 'The Terms of Use will be available in the next step.',
    privacyNotice: 'The Privacy Policy will be available in the next step.',
  },
};

@Injectable({ providedIn: 'root' })
export class LanguageService {
  readonly selectedLanguage = signal<LanguageCode>('en');
  readonly copy = computed(() => translations[this.selectedLanguage()]);

  setLanguage(value: string): void {
    if (value === 'pa' || value === 'hi' || value === 'en') {
      this.selectedLanguage.set(value);
    }
  }
}
