import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { AuthService } from '../services/auth.service';
import { UploadDialogComponent } from '../shared/upload-dialog';

@Component({
  selector: 'app-layout',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatSidenavModule,
    MatToolbarModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
  ],
  template: `
    <mat-sidenav-container class="layout-container">
      <mat-sidenav mode="side" opened class="sidenav">
        <div class="logo">
          <mat-icon>health_and_safety</mat-icon>
          <span>HealthBoard</span>
        </div>
        <mat-nav-list>
          <a mat-list-item routerLink="/dashboard" routerLinkActive="active">
            <mat-icon matListItemIcon>dashboard</mat-icon>
            <span matListItemTitle>Dashboard</span>
          </a>
          <a mat-list-item routerLink="/biomarkers" routerLinkActive="active">
            <mat-icon matListItemIcon>science</mat-icon>
            <span matListItemTitle>Biomarkers</span>
          </a>
          <a mat-list-item routerLink="/reports" routerLinkActive="active">
            <mat-icon matListItemIcon>description</mat-icon>
            <span matListItemTitle>Lab Reports</span>
          </a>
          <a mat-list-item routerLink="/settings" routerLinkActive="active">
            <mat-icon matListItemIcon>settings</mat-icon>
            <span matListItemTitle>Settings</span>
          </a>
        </mat-nav-list>
        <div class="sidenav-footer">
          <button mat-button (click)="auth.logout()">
            <mat-icon>logout</mat-icon>
            Sign Out
          </button>
        </div>
      </mat-sidenav>
      <mat-sidenav-content class="main-content">
        <mat-toolbar color="primary">
          <span>{{ getPageTitle() }}</span>
          <span class="spacer"></span>
          <span class="user-name">{{ auth.user()?.name || auth.user()?.email }}</span>
        </mat-toolbar>
        <div class="content">
          <router-outlet />
        </div>
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: `
    .layout-container {
      height: 100vh;
    }
    .sidenav {
      width: 240px;
      display: flex;
      flex-direction: column;
      background: #f5f6fa;
      border-right: 1px solid #e0e0e0;
    }
    .logo {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 16px;
      font-size: 20px;
      font-weight: 500;
    }
    .logo mat-icon {
      font-size: 28px;
      width: 28px;
      height: 28px;
      color: #3f51b5;
    }
    .sidenav-footer {
      margin-top: auto;
      padding: 16px;
      border-top: 1px solid #e0e0e0;
    }
    .main-content {
      display: flex;
      flex-direction: column;
    }
    .content {
      padding: 24px;
      flex: 1;
      overflow-y: auto;
    }
    .spacer {
      flex: 1;
    }
    .user-name {
      font-size: 14px;
    }
    .active {
      background: rgba(63, 81, 181, 0.08) !important;
    }
  `,
})
export class LayoutComponent {
  auth = inject(AuthService);
  private dialog = inject(MatDialog);

  getPageTitle(): string {
    return 'HealthBoard';
  }

  openUploadDialog() {
    this.dialog.open(UploadDialogComponent, { width: '700px' });
  }
}
