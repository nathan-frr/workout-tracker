
import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { switchMap } from 'rxjs';

import { environment } from '../../../environments/environment';
import { CsrfService } from '../../shared/auth/csrf.service';

const mutatingMethods = ['POST', 'PUT', 'PATCH', 'DELETE'];

export const apiUrlInterceptor: HttpInterceptorFn = (req, next) => {
    if (!req.url.startsWith('/api/')) {
        return next(req);
    }

    const csrfService = inject(CsrfService);

    const apiRequest = req.clone({
        url: environment.apiBaseUrl
            ? `${environment.apiBaseUrl}${req.url}`
            : req.url,
        withCredentials: true
    });

    if (!mutatingMethods.includes(req.method)) {
        return next(apiRequest);
    }

    return csrfService.getToken().pipe(
        switchMap(token => {
            const securedRequest = apiRequest.clone({
                setHeaders: {
                    'X-CSRF-TOKEN': token
                }
            });

            return next(securedRequest);
        })
    );
};
