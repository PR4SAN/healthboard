import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-delete-report-dialog',
  imports: [MatButtonModule, MatDialogModule, MatCheckboxModule, FormsModule, DatePipe],
  template: `
    <h2 mat-dialog-title>Delete Lab Report</h2>
    <mat-dialog-content>
      <p>Are you sure you want to delete this report?</p>
      <p class="report-info">
        <strong>{{ data.reportDate | date:'mediumDate' }}</strong>
        @if (data.labName) {
          &mdash; {{ data.labName }}
        }
      </p>
      @if (data.readingsCount > 0) {
        <mat-checkbox [(ngModel)]="deleteReadings">
          Also delete associated biomarker readings ({{ data.readingsCount }} readings)
        </mat-checkbox>
      }
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancel</button>
      <button mat-flat-button class="confirm-btn"
        [mat-dialog-close]="{ confirmed: true, deleteReadings: deleteReadings }">
        Delete
      </button>
    </mat-dialog-actions>
  `,
  styles: `
    .confirm-btn {
      background-color: var(--mat-sys-error);
      color: var(--mat-sys-on-error);
    }
    .report-info { color: #666; margin: 8px 0 16px; }
  `,
})
export class DeleteReportDialogComponent {
  data = inject<{ reportDate: string; labName?: string; readingsCount: number }>(MAT_DIALOG_DATA);
  deleteReadings = false;
}
