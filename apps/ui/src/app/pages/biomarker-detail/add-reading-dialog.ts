import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-add-reading-dialog',
  imports: [
    FormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatDatepickerModule,
    MatNativeDateModule,
  ],
  template: `
    <h2 mat-dialog-title>Add Reading</h2>
    <mat-dialog-content>
      <form class="form">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Value</mat-label>
          <input matInput type="number" [(ngModel)]="value" name="value" required />
          @if (data.unit) {
            <span matTextSuffix>{{ data.unit }}</span>
          }
        </mat-form-field>
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Date</mat-label>
          <input matInput [matDatepicker]="picker" [(ngModel)]="readingDate" name="readingDate" required />
          <mat-datepicker-toggle matIconSuffix [for]="picker"></mat-datepicker-toggle>
          <mat-datepicker #picker></mat-datepicker>
        </mat-form-field>
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Notes (optional)</mat-label>
          <input matInput [(ngModel)]="notes" name="notes" />
        </mat-form-field>
      </form>
      @if (error()) {
        <div class="error">{{ error() }}</div>
      }
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancel</button>
      <button mat-flat-button color="primary" (click)="save()" [disabled]="!value || !readingDate || loading()">
        Save
      </button>
    </mat-dialog-actions>
  `,
  styles: `
    .form { display: flex; flex-direction: column; gap: 4px; }
    .full-width { width: 100%; }
    .error { color: #f44336; margin-top: 8px; }
  `,
})
export class AddReadingDialogComponent {
  private api = inject(ApiService);
  private dialogRef = inject(MatDialogRef<AddReadingDialogComponent>);
  data = inject(MAT_DIALOG_DATA) as { biomarkerId: number; unit: string };

  value: number | null = null;
  readingDate: Date | null = new Date();
  notes = '';
  loading = signal(false);
  error = signal('');

  save() {
    if (!this.value || !this.readingDate) return;
    this.loading.set(true);

    this.api.createReading({
      biomarkerId: this.data.biomarkerId,
      value: this.value,
      unit: this.data.unit,
      readingDate: this.readingDate.toISOString().split('T')[0],
      notes: this.notes || undefined,
    }).subscribe({
      next: () => this.dialogRef.close(true),
      error: (err) => {
        this.error.set(err.error?.message || 'Failed to save');
        this.loading.set(false);
      },
    });
  }
}
