import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter, withHashLocation, withInMemoryScrolling } from '@angular/router';

import { routes } from './app.routes';
import { PollStore } from './polls/poll-store';

const APP_CONFIG: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      // Static hosting cannot rewrite survey URLs to index.html.
      ...(new URL(document.baseURI).pathname === '/Poll_App/' ? [withHashLocation()] : []),
      withInMemoryScrolling({ scrollPositionRestoration: 'enabled' }),
    ),
    provideAppInitializer(() => {
      void inject(PollStore).load();
    }),
  ],
};

export { APP_CONFIG as appConfig };
