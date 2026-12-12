import {
  ApplicationConfig,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import {
  TitleStrategy,
  provideRouter,
  withComponentInputBinding,
  withInMemoryScrolling,
  withPreloading,
  withViewTransitions,
} from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';

import { routes } from './app.routes';
import { authInterceptor } from './core/auth/auth-interceptor';
import { TranslatedTitleStrategy, currentLang, loadEnglish } from './core/i18n/i18n';
import { IdlePreloading } from './core/services/preloading';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    // Anglais choisi : le dictionnaire est chargé avant le premier affichage (jamais de texte en français)
    provideAppInitializer(() => (currentLang() === 'en' ? loadEnglish() : undefined)),
    provideRouter(
      routes,
      withComponentInputBinding(),
      withPreloading(IdlePreloading),
      withInMemoryScrolling({ scrollPositionRestoration: 'top' }),
      // Fondu entre les pages ; ignoré pour les changements de paramètres (filtres du catalogue)
      withViewTransitions({
        // Pas de fondu au premier affichage : la page partait d'une opacité nulle, ce qui retardait
        // l'affichage du contenu principal (LCP) de la durée de la transition
        skipInitialTransition: true,
        onViewTransitionCreated: ({ transition, from, to }) => {
          const path = (s: typeof from) => s.root.firstChild?.routeConfig?.path ?? '';
          // Même page (filtres, pagination) : pas d'animation, sans annuler la transition
          // (skipTransition() ferait journaliser une erreur par le routeur)
          const root = document.documentElement;
          root.classList.toggle('vt-instant', path(from) === path(to));
          transition.finished
            .finally(() => root.classList.remove('vt-instant'))
            .catch(() => undefined);
        },
      }),
    ),
    provideHttpClient(withInterceptors([authInterceptor])),
    // Titres des onglets traduits selon la langue choisie
    { provide: TitleStrategy, useClass: TranslatedTitleStrategy },
  ],
};
