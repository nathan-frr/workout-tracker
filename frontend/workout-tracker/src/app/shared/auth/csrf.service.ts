
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, of, shareReplay, tap, finalize } from 'rxjs';

interface CsrfTokenResponse {
    requestToken: string;
}

@Injectable({
    providedIn: 'root'
})
export class CsrfService {
    private readonly http = inject(HttpClient);

    private token: string | null = null;
    private tokenRequest$: Observable<string> | null = null;

    getToken(): Observable<string> {
        if (this.token) {
            return of(this.token);
        }

        if (!this.tokenRequest$) {
            this.tokenRequest$ = this.fetchToken();
        }

        return this.tokenRequest$;
    }

    refreshToken(): Observable<void> {
        this.token = null;
        this.tokenRequest$ = null;

        return this.fetchToken().pipe(
            map(() => undefined)
        );
    }

    clearToken(): void {
        this.token = null;
        this.tokenRequest$ = null;
    }

    private fetchToken(): Observable<string> {
        const request$ = this.http
            .get<CsrfTokenResponse>('/api/auth/csrf-token')
            .pipe(
                map(response => response.requestToken),
                tap(token => {
                    this.token = token;
                }),
                finalize(() => {
                    if (this.tokenRequest$ === request$) {
                        this.tokenRequest$ = null;
                    }
                }),
                shareReplay(1)
            );

        this.tokenRequest$ = request$;

        return request$;
    }
}
