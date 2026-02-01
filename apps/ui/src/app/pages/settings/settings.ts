import { Component, effect, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-settings',
  imports: [
    FormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
  ],
  template: `
    <div class="settings-page">
      <h2>Settings</h2>

      <mat-card>
        <mat-card-header>
          <mat-card-title>Profile</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Name</mat-label>
            <input matInput [(ngModel)]="name" />
          </mat-form-field>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Email</mat-label>
            <input matInput [(ngModel)]="email" type="email" />
          </mat-form-field>

          @if (message()) {
            <div [class]="messageType() === 'error' ? 'error' : 'success'">
              {{ message() }}
            </div>
          }
        </mat-card-content>
        <mat-card-actions align="end">
          <button mat-flat-button color="primary" (click)="save()" [disabled]="saving()">
            <mat-icon>save</mat-icon> Save Changes
          </button>
        </mat-card-actions>
      </mat-card>
    </div>
  `,
  styles: `
    .settings-page { display: flex; flex-direction: column; gap: 16px; max-width: 600px; }
    h2 { margin: 0; }
    .full-width { width: 100%; }
    mat-card-content { display: flex; flex-direction: column; gap: 8px; padding-top: 16px; }
    .error { color: #f44336; margin-top: 8px; }
    .success { color: #4caf50; margin-top: 8px; }
  `,
})
export class SettingsComponent implements OnInit {
  private api = inject(ApiService);
  private authService = inject(AuthService);

  name = '';
  email = '';
  saving = signal(false);
  message = signal('');
  messageType = signal<'error' | 'success'>('success');

  constructor() {
    effect(() => {
      const user = this.authService.user();
      if (user) {
        this.name = user.name || '';
        this.email = user.email || '';
      }
    });
  }

  ngOnInit() {}


  save() {
    this.saving.set(true);
    this.message.set('');
    this.api.updateProfile({ name: this.name, email: this.email }).subscribe({
      next: () => {
        this.saving.set(false);
        this.message.set('Profile updated successfully.');
        this.messageType.set('success');
        this.authService.refreshUser();
      },
      error: (err) => {
        this.saving.set(false);
        this.message.set(err.error?.message || 'Failed to update profile.');
        this.messageType.set('error');
      },
    });
  }
}
