import { TestBed } from '@angular/core/testing';

import { AuthFlowService } from './auth-flow';

describe('AuthFlowService', () => {
  let service: AuthFlowService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AuthFlowService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should keep the demo sign-up data in memory and reset it between flows', () => {
    service.begin('signup', '9876543210');
    service.otp.set('123456');
    service.name.set('Gurpreet');
    service.village.set('Sample village');

    service.reset();

    expect(service.mode()).toBe('signup');
    expect(service.phoneNumber()).toBe('');
    expect(service.otp()).toBe('');
    expect(service.name()).toBe('');
    expect(service.village()).toBe('');
  });
});
