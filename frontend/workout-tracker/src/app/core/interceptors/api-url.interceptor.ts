import { HttpInterceptorFn } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export const apiUrlInterceptor: HttpInterceptorFn = (req, next) => {
    if (!req.url.startsWith('/api/')) {
        return next(req);
    }

    if (!environment.apiBaseUrl) {
        return next(req);
    }

    const apiRequest = req.clone({
        url: `${environment.apiBaseUrl}${req.url}`,
        withCredentials: true
    });

    return next(apiRequest);
};