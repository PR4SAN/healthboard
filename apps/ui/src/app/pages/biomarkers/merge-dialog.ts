import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatRadioModule } from '@angular/material/radio';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-merge-dialog',
  imports: [
    FormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatRadioModule,
    MatIconModule,
    MatListModule,
  ],
  template: `
    <h2 mat-dialog-title>Merge Biomarkers</h2>
    <mat-dialog-content>
      <p>Select the target biomarker and choose a display name:</p>

      <mat-radio-group [(ngModel)]="targetId" (change)="onTargetChange($event)">
        @for (bm of data.biomarkers; track bm.id) {
          <mat-radio-button [value]="bm.id">
            {{ bm.display_name }}
            <span class="reading-count">({{ bm.reading_count }} readings)</span>
          </mat-radio-button>
        }
      </mat-radio-group>

      <mat-form-field appearance="outline" class="full-width" style="margin-top: 16px;">
        <mat-label>Display Name</mat-label>
        <input matInput [(ngModel)]="displayName" />
      </mat-form-field>

      @if (error()) {
        <div class="error">{{ error() }}</div>
      }
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancel</button>
      <button mat-flat-button color="primary" (click)="merge()" [disabled]="!targetId || !displayName || loading()">
        Merge & Combine
      </button>
    </mat-dialog-actions>
  `,
  styles: `
    mat-radio-button {
      display: block;
      margin: 8px 0;
    }
    .reading-count {
      color: #666;
      font-size: 12px;
    }
    .full-width {
      width: 100%;
    }
    .error {
      color: #f44336;
      margin-top: 8px;
    }
  `,
})
export class MergeDialogComponent {
  private api = inject(ApiService);
  private dialogRef = inject(MatDialogRef<MergeDialogComponent>);
  data = inject(MAT_DIALOG_DATA) as { biomarkers: any[] };

  targetId: number | null = this.data.biomarkers[0]?.id || null;
  displayName = this.data.biomarkers[0]?.display_name || '';
  loading = signal(false);
  error = signal('');

  onTargetChange(event: any) {
    const selected = this.data.biomarkers.find((b: any) => b.id === event.value);
    if (selected) {
      this.displayName = selected.display_name;
    }
  }

  merge() {
    if (!this.targetId || !this.displayName) return;

    const sourceIds = this.data.biomarkers.map((b: any) => b.id);
    this.loading.set(true);

    this.api.mergeBiomarkers(sourceIds, this.targetId, this.displayName).subscribe({
      next: () => this.dialogRef.close(true),
      error: (err) => {
        this.error.set(err.error?.message || 'Merge failed');
        this.loading.set(false);
      },
    });
  }
}
