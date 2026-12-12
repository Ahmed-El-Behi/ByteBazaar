import { HttpInterceptorFn } from '@angular/common/http';
import { currentLang } from '../i18n/i18n';
import { API_URL } from '../api/models';

// Requêtes vers notre API uniquement :
//  - "Accept-Language" : l'API répond dans la langue choisie sur le site (messages, erreurs) ;
//  - withCredentials : le cookie de session httpOnly accompagne la requête, même si l'API est servie
//    depuis une autre origine autorisée (sur la même origine, le navigateur l'envoie de toute façon).
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith(API_URL)) return next(req);
  return next(
    req.clone({
      withCredentials: true,
      setHeaders: { 'Accept-Language': currentLang() },
    }),
  );
};
