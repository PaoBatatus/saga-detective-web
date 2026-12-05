import {
  HttpErrorResponse,
  HttpInterceptorFn,
  HttpRequest,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, from, switchMap, throwError } from 'rxjs';

import { AuthService } from './auth.service';
import { API_URL } from './config';

/**
 * 1) Coloca "Authorization: Bearer <access token>" nas chamadas da API.
 * 2) Se a API responder 401 (token expirado), renova pelo refresh token e repete a chamada uma vez.
 *    Se a renovacao falhar, limpa a sessao e manda para o login.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const comToken = (r: HttpRequest<unknown>): HttpRequest<unknown> => {
    const token = auth.token();
    if (token && r.url.startsWith(API_URL) && !r.headers.has('Authorization')) {
      return r.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
    }
    return r;
  };

  return next(comToken(req)).pipe(
    catchError((erro: unknown) => {
      const deveRenovar =
        erro instanceof HttpErrorResponse &&
        erro.status === 401 &&
        req.url.startsWith(API_URL) &&
        !req.headers.has('Authorization');

      if (!deveRenovar) {
        return throwError(() => erro);
      }

      return from(auth.renovar()).pipe(
        switchMap((renovou) => {
          if (!renovou) {
            auth.limpar();
            void router.navigateByUrl('/login');
            return throwError(() => erro);
          }
          return next(comToken(req));
        }),
      );
    }),
  );
};
