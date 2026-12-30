import { HttpInterceptorFn } from '@angular/common/http';

export const credentialsInterceptor: HttpInterceptorFn = (request, next) =>
  request.url.startsWith('/api/v1/')
    ? next(request.clone({ withCredentials: true }))
    : next(request);
