# Product Requirements Document (PRD)

## 1. Product Overview

**Product:** Agricultural Equipment Rental Marketplace

**Initial Market:** Punjab, India

**Product Type:** Mobile-first Progressive Web Application (PWA)

**Business Model:** Two-sided rental marketplace with platform-managed bookings and percentage-based commission.

### Vision

Build a trusted digital marketplace that connects farmers who own agricultural machinery with farmers who need to rent it.

The platform will help equipment owners generate additional income from underutilized machinery while giving other farmers affordable access to agricultural equipment without purchasing it.

The platform will initially focus on tractors, with the architecture supporting additional agricultural machinery in the future.

## 2. Target Users

### A. Equipment Owners

Farmers who own tractors and want to generate additional income by renting them out.

Their requirements:
- Register and create a profile.
- List one or multiple tractors.
- Upload tractor photographs.
- Set hourly rental prices.
- Specify driver availability.
- Define delivery and pickup options.
- Manage availability.
- Accept or reject booking requests.
- Track completed bookings and earnings.

### B. Equipment Renters

Farmers who need agricultural machinery but do not own it.

Their requirements:
- Register and create a profile.
- Find nearby tractors.
- Compare rental prices.
- Select driver or self-drive options.
- Select delivery or pickup.
- Request bookings.
- Make payments.
- Track booking status.
- View previous bookings.

### C. Platform Administrators

Platform employees responsible for managing marketplace operations.

Their requirements:
- Manage users.
- Verify users and equipment listings.
- Monitor bookings.
- Manage cancellations and disputes.
- Configure commission rates.
- Monitor payments and payouts.
- View marketplace performance.

A single registered user can operate as both an equipment owner and a renter.

## 3. Core Product Features

### 3.1 User Authentication
- Mobile number registration.
- OTP-based login.
- User profile management.
- Village selection.
- Language preferences.
- Verification status.

### 3.2 Tractor Management
- Add multiple tractors.
- Select tractor brand and model.
- Upload tractor photographs.
- Enter manufacturing year and horsepower where available.
- Set hourly rental price.
- Configure minimum booking duration.
- Specify driver availability.
- Specify self-drive availability.
- Configure delivery and pickup options.
- Manage tractor availability.
- Edit or deactivate listings.

### 3.3 Tractor Discovery
- Search by village.
- Discover nearby tractors.
- Filter by distance.
- Filter by hourly price.
- Filter by driver availability.
- Filter by delivery/pickup option.
- View tractor details and photographs.
- View owner information and verification status.

### 3.4 Booking Management
- Select tractor.
- Select booking date and time.
- Specify required working hours.
- Select driver preference.
- Select delivery or pickup.
- Calculate estimated booking amount.
- Submit booking request.
- Owner accepts or rejects requests.
- Track booking status.
- Start and complete rental using OTP verification.
- Maintain booking history.

### 3.5 Payment Management
- Online payment integration.
- Payment confirmation.
- Booking amount calculation.
- Configurable platform commission.
- Owner payout management.
- Refund management.
- Payment transaction history.

### 3.6 Notifications
- Booking request notifications.
- Acceptance and rejection notifications.
- Payment confirmation.
- Booking reminders.
- Rental start and completion.
- Cancellation and refund updates.
- Owner payout notifications.

### 3.7 Administration
- User management.
- Tractor listing approval.
- Booking monitoring.
- Payment monitoring.
- Commission configuration.
- Dispute management.
- Basic analytics and reporting.

## 4. Business Rules

1. Every tractor must belong to a registered equipment owner.
2. A tractor listing must be approved before public visibility.
3. Owners can accept or reject booking requests.
4. Confirmed bookings must not overlap.
5. Rental pricing is calculated hourly.
6. Delivery charges are maintained separately from rental charges.
7. Driver and self-drive rental options are independently configurable.
8. Self-drive rentals require appropriate renter and licence verification.
9. Platform commission is configurable.
10. Booking completion requires a recorded completion event.
11. Payments and payouts must maintain an auditable transaction history.
12. Booking cancellations follow configurable platform policies.

## 5. Initial Geographical Scope

The first release will target one village cluster in Punjab.

The pilot will initially aim to onboard:
- 15–20 tractor owners.
- 15–20 tractor listings.
- 5–10 neighbouring villages.
- 30–50 potential renters.

These are initial validation targets, not guaranteed adoption figures.

## 6. Supported Languages

- Punjabi (Gurmukhi) – Primary.
- Hindi – Secondary.
- English – Additional.

The interface must use simple language suitable for rural users.

## 7. Platform Requirements

- Installable Progressive Web Application.
- Mobile-first responsive interface.
- Android Chrome as the primary initial browser.
- Support for modern desktop browsers.
- Optimized for slower mobile internet connections.
- Camera access for tractor photographs.
- Location access with user permission.
- Push notification support where available.

## 8. Future Product Expansion

The platform should support additional equipment categories without changing its core marketplace architecture.

Potential future categories:
- Rotavators.
- Rippers.
- Cultivators.
- Seed drills.
- Ploughs.
- Combine harvesters.
- Agricultural drones.
- Other farm machinery and services.

## 9. Business Revenue Model

The platform earns a percentage commission on successful rental transactions.

Commission rates must be configurable by administrators.

The platform will initially focus on transaction-based revenue rather than subscriptions.

## 10. Product Success Objectives

The initial product should demonstrate:

- Farmers can successfully register.
- Owners can list and manage tractors.
- Renters can discover nearby available tractors.
- Booking requests can be accepted and rejected.
- Confirmed bookings cannot overlap.
- Payments can be verified.
- Rental completion can be recorded.
- Platform commission can be calculated correctly.
- Owners can receive settlements.
- Administrators can manage the complete booking lifecycle.

## 11. Out of Scope for Initial Release

- Live GPS tracking.
- AI-based recommendations.
- Subscription packages.
- Loyalty programmes.
- Advanced analytics.
- Multiple equipment categories.
- Native Android and iOS applications.
- Complex in-app messaging.

## 12. Product Positioning

The platform is not simply a classified listing service.

It is a managed agricultural equipment rental marketplace that facilitates discovery, availability, booking, payments and transaction management between farmers.