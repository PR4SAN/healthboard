import { Component, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatDatepickerModule } from '@angular/material/datepicker';
import {
  MatNativeDateModule,
  DateAdapter,
  MAT_DATE_FORMATS,
  NativeDateAdapter,
} from '@angular/material/core';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { ApiService } from '../services/api.service';

const YYYY_MM_DD_FORMAT = {
  parse: { dateInput: 'YYYY-MM-DD' },
  display: {
    dateInput: { year: 'numeric', month: '2-digit', day: '2-digit' } as Intl.DateTimeFormatOptions,
    monthYearLabel: { year: 'numeric', month: 'short' } as Intl.DateTimeFormatOptions,
    dateA11yLabel: { year: 'numeric', month: 'long', day: 'numeric' } as Intl.DateTimeFormatOptions,
    monthYearA11yLabel: { year: 'numeric', month: 'long' } as Intl.DateTimeFormatOptions,
  },
};

class YyyyMmDdDateAdapter extends NativeDateAdapter {
  override format(date: Date, displayFormat: Object): string {
    if (displayFormat === YYYY_MM_DD_FORMAT.display.dateInput) {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    }
    return super.format(date, displayFormat);
  }
}

@Component({
  selector: 'app-upload-dialog',
  imports: [
    FormsModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatProgressBarModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatDialogModule,
  ],
  providers: [
    { provide: DateAdapter, useClass: YyyyMmDdDateAdapter },
    { provide: MAT_DATE_FORMATS, useValue: YYYY_MM_DD_FORMAT },
  ],
  template: `
    <h2 mat-dialog-title>Upload Lab Report</h2>
    <mat-dialog-content>
      <!-- Drop Zone -->
      <div
        class="drop-zone"
        [class.drag-over]="isDragOver()"
        [class.has-file]="!!selectedFile()"
        (dragover)="onDragOver($event)"
        (dragleave)="isDragOver.set(false)"
        (drop)="onDrop($event)"
        (click)="fileInput.click()"
      >
        @if (selectedFile()) {
          <mat-icon>description</mat-icon>
          <p>{{ selectedFile()!.name }}</p>
          <p class="file-size">
            {{ (selectedFile()!.size / 1024).toFixed(1) }} KB
          </p>
        } @else {
          <mat-icon>cloud_upload</mat-icon>
          <p>Drag & drop a PDF file here, or click to browse</p>
          <p class="hint">Maximum file size: 10 MB</p>
        }
        <input
          #fileInput
          type="file"
          accept=".pdf"
          hidden
          (change)="onFileSelected($event)"
        />
      </div>

      <!-- Form Fields -->
      <div class="form-fields">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Report Date</mat-label>
          <input
            matInput
            [matDatepicker]="picker"
            [(ngModel)]="reportDate"
            name="reportDate"
            required
          />
          <mat-datepicker-toggle
            matIconSuffix
            [for]="picker"
          ></mat-datepicker-toggle>
          <mat-datepicker #picker></mat-datepicker>
        </mat-form-field>
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Lab Name (optional)</mat-label>
          <input matInput [(ngModel)]="labName" name="labName" />
        </mat-form-field>
      </div>

      @if (processing()) {
        <mat-progress-bar
          mode="indeterminate"
          class="progress"
        ></mat-progress-bar>
      }

      @if (error()) {
        <div class="error-message">{{ error() }}</div>
      }

      <!-- Results -->
      @if (results()) {
        <div class="results-section">
          <h3>
            Extraction Results — Found
            {{ results()!.extracted_biomarkers.length }} biomarkers
          </h3>
          <div class="biomarker-results">
            @for (bm of results()!.extracted_biomarkers; track bm.id) {
              <div class="biomarker-result" [class.new]="bm.is_new">
                <div class="bm-header">
                  <span class="bm-name">{{ bm.display_name }}</span>
                  @if (bm.is_new) {
                    <mat-icon class="new-badge">fiber_new</mat-icon>
                  }
                </div>
                <div class="bm-value">
                  {{ bm.reading.value }} {{ bm.reading.unit }}
                </div>
              </div>
            }
          </div>

          @if (results()!.suggestions.length > 0) {
            <h3>Possible Duplicates</h3>
            @for (s of results()!.suggestions; track s.id) {
              <div class="suggestion-card">
                <p>
                  <strong>{{ s.new_biomarker.display_name }}</strong>
                  looks similar to
                  <strong>{{ s.similar_to.display_name }}</strong>
                  ({{ (s.similarity_score * 100).toFixed(0) }}% match)
                </p>
              </div>
            }
          }
        </div>
      }
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      @if (results()) {
        <button
          mat-flat-button
          color="primary"
          (click)="dialogRef.close(results())"
        >
          Done
        </button>
      } @else {
        <button mat-button (click)="dialogRef.close()">Cancel</button>
        <button
          mat-flat-button
          color="primary"
          [disabled]="!selectedFile() || !reportDate || processing()"
          (click)="onUpload()"
        >
          @if (processing()) {
            <span class="processing-content">
              <mat-spinner diameter="20"></mat-spinner>
              Processing...
            </span>
          } @else {
            Upload & Extract
          }
        </button>
      }
    </mat-dialog-actions>
  `,
  styles: `
    .processing-content {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .drop-zone {
      border: 2px dashed #ccc;
      border-radius: 12px;
      padding: 48px 24px;
      text-align: center;
      cursor: pointer;
      transition: all 0.2s;
      margin-bottom: 16px;
    }
    .drop-zone:hover,
    .drop-zone.drag-over {
      border-color: #3f51b5;
      background: rgba(63, 81, 181, 0.04);
    }
    .drop-zone.has-file {
      border-color: #4caf50;
      background: rgba(76, 175, 80, 0.04);
    }
    .drop-zone mat-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      color: #999;
    }
    .drop-zone .hint {
      color: #999;
      font-size: 12px;
    }
    .drop-zone .file-size {
      color: #666;
      font-size: 14px;
    }
    .form-fields {
      display: flex;
      gap: 16px;
    }
    .full-width {
      width: 100%;
    }
    .progress {
      margin-top: 16px;
    }
    .error-message {
      color: #f44336;
      margin-top: 16px;
      padding: 8px;
      background: #ffebee;
      border-radius: 4px;
    }
    .results-section {
      margin-top: 16px;
    }
    .biomarker-results {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 12px;
    }
    .biomarker-result {
      padding: 12px;
      border: 1px solid #e0e0e0;
      border-radius: 8px;
    }
    .biomarker-result.new {
      border-color: #4caf50;
    }
    .bm-header {
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .bm-name {
      font-weight: 500;
      font-size: 14px;
    }
    .new-badge {
      color: #4caf50;
      font-size: 18px;
      width: 18px;
      height: 18px;
    }
    .bm-value {
      font-size: 18px;
      font-weight: 600;
      margin-top: 4px;
    }
    .suggestion-card {
      padding: 12px;
      background: #fff3e0;
      border-radius: 8px;
      margin-bottom: 8px;
    }
  `,
})
export class UploadDialogComponent {
  dialogRef = inject(MatDialogRef<UploadDialogComponent>);
  private api = inject(ApiService);

  constructor() {
    effect(() => {
      this.dialogRef.disableClose = this.processing();
    });
  }

  selectedFile = signal<File | null>(null);
  isDragOver = signal(false);
  reportDate: Date | null = new Date();
  labName = '';
  processing = signal(false);
  error = signal('');
  results = signal<any | null>(null);

  onDragOver(event: DragEvent) {
    event.preventDefault();
    this.isDragOver.set(true);
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    this.isDragOver.set(false);
    const file = event.dataTransfer?.files[0];
    if (file?.type === 'application/pdf') {
      this.selectedFile.set(file);
    }
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) {
      this.selectedFile.set(file);
    }
  }

  onUpload() {
    const file = this.selectedFile();
    if (!file || !this.reportDate) return;

    this.processing.set(true);
    this.error.set('');
    this.results.set(null);

    const year = this.reportDate.getFullYear();
    const month = String(this.reportDate.getMonth() + 1).padStart(2, '0');
    const day = String(this.reportDate.getDate()).padStart(2, '0');
    const dateStr = `${year}-${month}-${day}`;
    this.api.uploadReport(file, dateStr, this.labName || undefined).subscribe({
      next: (res) => {
        this.results.set(res.data);
        this.processing.set(false);
      },
      error: (err) => {
        this.error.set(err.error?.message || 'Upload failed');
        this.processing.set(false);
      },
    });
  }
}
