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
  hireComingSoonTitle: string;
  hireComingSoonMessage: string;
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
    listingValidationError: 'ਜਾਂਚ ਲਈ ਭੇਜਣ ਤੋਂ ਪਹਿਲਾਂ ਸੰਦ ਦੀ ਕਿਸਮ, ਨਾਮ, ਪਿੰਡ, ਕਿਰਾਇਆ, ਤਸਵੀਰ ਅਤੇ ਕਿਰਾਏ ਦੇ ਵਿਕਲਪ ਭਰੋ।',
    photoError: '3 ਤੱਕ ਤਸਵੀਰਾਂ ਚੁਣੋ। ਸਿਰਫ਼ ਤਸਵੀਰਾਂ ਵਰਤੋ ਅਤੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
    draftNotFound: 'ਇਹ ਡਰਾਫਟ ਨਹੀਂ ਮਿਲਿਆ। ਤੁਹਾਡੀਆਂ ਲਿਸਟਿੰਗਾਂ ਤੋਂ ਦੁਬਾਰਾ ਖੋਲ੍ਹੋ।',
    hireComingSoonTitle: 'ਸੰਦ ਲੱਭਣ ਦੀ ਸਹੂਲਤ ਜਲਦੀ ਆ ਰਹੀ ਹੈ',
    hireComingSoonMessage: 'ਤੁਸੀਂ ਹੁਣ ਵੀ ਆਪਣੇ ਸੰਦ ਲਿਸਟ ਕਰ ਸਕਦੇ ਹੋ। ਨੇੜਲੇ ਸੰਦ ਲੱਭਣ ਦੀ ਸਹੂਲਤ ਅਗਲੇ ਪੜਾਅ ਵਿੱਚ ਆਵੇਗੀ।',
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
    listingValidationError: 'जाँच के लिए भेजने से पहले उपकरण का प्रकार, नाम, गाँव, किराया, तस्वीर और किराये के विकल्प भरें।',
    photoError: 'अधिकतम 3 तस्वीरें चुनें। केवल तस्वीरें चुनें और फिर कोशिश करें।',
    draftNotFound: 'यह ड्राफ़्ट नहीं मिला। अपनी लिस्टिंग से इसे फिर खोलें।',
    hireComingSoonTitle: 'उपकरण खोजना जल्द उपलब्ध होगा',
    hireComingSoonMessage: 'आप अभी अपना उपकरण सूचीबद्ध कर सकते हैं। आस-पास उपकरण खोजने की सुविधा अगले चरण में आएगी।',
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
    listingValidationError: 'Enter the equipment type, name, village, rental rate, at least one photo, and rental options before sending for review.',
    photoError: 'Choose up to 3 image files and try again.',
    draftNotFound: 'This draft could not be found. Open it again from your listings.',
    hireComingSoonTitle: 'Equipment hire is coming soon',
    hireComingSoonMessage: 'You can list your equipment now. Finding nearby equipment will be available in a later step.',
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
  readonly selectedLanguage = signal<LanguageCode>('pa');
  readonly copy = computed(() => translations[this.selectedLanguage()]);

  setLanguage(value: string): void {
    if (value === 'pa' || value === 'hi' || value === 'en') {
      this.selectedLanguage.set(value);
    }
  }
}
