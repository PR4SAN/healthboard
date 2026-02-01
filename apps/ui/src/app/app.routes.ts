import { Route } from '@angular/router';
import { authGuard } from './guards/auth.guard';

export const appRoutes: Route[] = [
  { path: 'login', loadComponent: () => import('./auth/login').then(m => m.LoginComponent) },
  { path: 'register', loadComponent: () => import('./auth/register').then(m => m.RegisterComponent) },
  {
    path: '',
    loadComponent: () => import('./layout/layout').then(m => m.LayoutComponent),
    canActivate: [authGuard],
    children: [
      { path: 'dashboard', loadComponent: () => import('./pages/dashboard/dashboard').then(m => m.DashboardComponent) },
      { path: 'upload', loadComponent: () => import('./pages/upload/upload').then(m => m.UploadComponent) },
      { path: 'biomarkers', loadComponent: () => import('./pages/biomarkers/biomarkers').then(m => m.BiomarkersComponent) },
      { path: 'biomarkers/:id', loadComponent: () => import('./pages/biomarker-detail/biomarker-detail').then(m => m.BiomarkerDetailComponent) },
      { path: 'reports', loadComponent: () => import('./pages/reports/reports').then(m => m.ReportsComponent) },
      { path: 'reports/:id', loadComponent: () => import('./pages/report-detail/report-detail').then(m => m.ReportDetailComponent) },
      { path: 'settings', loadComponent: () => import('./pages/settings/settings').then(m => m.SettingsComponent) },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
    ],
  },
];
