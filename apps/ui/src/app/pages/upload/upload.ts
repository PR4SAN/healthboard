import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatChipsModule } from '@angular/material/chips';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-upload',
  imports: [
    FormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatProgressBarModule,
    MatChipsModule,
    MatDatepickerModule,
    MatNativeDateModule,
  ],
  template: `
    <div class="upload-page">
      <mat-card class="upload-card">
        <mat-card-header>
          <mat-card-title>Upload Lab Report</mat-card-title>
          <mat-card-subtitle>Upload a PDF lab report to extract biomarker data</mat-card-subtitle>
        </mat-card-header>
        <mat-card-content>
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
              <p class="file-size">{{ (selectedFile()!.size / 1024).toFixed(1) }} KB</p>
            } @else {
              <mat-icon>cloud_upload</mat-icon>
              <p>Drag & drop a PDF file here, or click to browse</p>
              <p class="hint">Maximum file size: 10 MB</p>
            }
            <input #fileInput type="file" accept=".pdf" hidden (change)="onFileSelected($event)" />
          </div>

          <!-- Form Fields -->
          <div class="form-fields">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Report Date</mat-label>
              <input matInput [matDatepicker]="picker" [(ngModel)]="reportDate" name="reportDate" required />
              <mat-datepicker-toggle matIconSuffix [for]="picker"></mat-datepicker-toggle>
              <mat-datepicker #picker></mat-datepicker>
            </mat-form-field>
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Lab Name (optional)</mat-label>
              <input matInput [(ngModel)]="labName" name="labName" />
            </mat-form-field>
          </div>

          <button
            mat-flat-button
            color="primary"
            class="full-width"
            [disabled]="!selectedFile() || !reportDate || processing()"
            (click)="onUpload()"
          >
            @if (processing()) {
              <mat-spinner diameter="20"></mat-spinner>
              Processing...
            } @else {
              Upload & Extract
            }
          </button>

          @if (processing()) {
            <mat-progress-bar mode="indeterminate" class="progress"></mat-progress-bar>
          }

          @if (error()) {
            <div class="error-message">{{ error() }}</div>
          }
        </mat-card-content>
      </mat-card>

      <!-- Results -->
      @if (results()) {
        <mat-card class="results-card">
          <mat-card-header>
            <mat-card-title>Extraction Results</mat-card-title>
            <mat-card-subtitle>
              Found {{ results()!.extracted_biomarkers.length }} biomarkers
            </mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            <div class="biomarker-results">
              @for (bm of results()!.extracted_biomarkers; track bm.id) {
                <div class="biomarker-result" [class.new]="bm.is_new">
                  <div class="bm-header">
                    <span class="bm-name">{{ bm.display_name }}</span>
                    @if (bm.is_new) {
                      <mat-icon class="new-badge" matTooltip="New biomarker">fiber_new</mat-icon>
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
          </mat-card-content>
        </mat-card>
      }
    </div>
  `,
  styles: `
    .upload-page {
      max-width: 700px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      gap: 24px;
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
    .drop-zone:hover, .drop-zone.drag-over {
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
export class UploadComponent {
  private api = inject(ApiService);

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

    const dateStr = this.reportDate.toISOString().split('T')[0];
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
