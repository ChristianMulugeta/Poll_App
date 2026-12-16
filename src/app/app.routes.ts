import { Routes } from '@angular/router';

import { Home } from './home/home';
import { SurveyDetail } from './survey-detail/survey-detail';

const APP_ROUTES: Routes = [
  { path: '', pathMatch: 'full', component: Home },
  { path: 'surveys/:id', component: SurveyDetail },
];

export { APP_ROUTES as routes };
