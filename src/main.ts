/* frontend/src/main.ts */
import { bootstrapApplication } from '@angular/platform-browser';
import { importProvidersFrom } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

import { App } from './app/app';
import { routes } from './app/app.routes';
import { CoreModule } from './app/core/core-module';
import { SharedModule } from './app/shared/shared-module';

bootstrapApplication(App, {
  providers: [
    provideRouter(routes),

    provideHttpClient(withInterceptorsFromDi()),

    importProvidersFrom(
      BrowserAnimationsModule,
      CoreModule,
      SharedModule
    )
  ]
}).catch(err => console.error(err));
