import { Routes } from '@angular/router';
import { SectionListComponent } from './section-list/section-list';
import { GradeManagerComponent } from './grade-manager/grade-manager';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/sections',
    pathMatch: 'full'
  },
  {
    path: 'sections',
    component: SectionListComponent
  },
  {
    path: 'sections/:id',
    component: SectionListComponent
  },
  {
    path: 'grades/:id',
    component: GradeManagerComponent
  },
  {
    path: '**',
    redirectTo: '/sections'
  }
];