import { Component, inject, signal, OnInit, ElementRef, viewChild } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { MatTabsModule } from '@angular/material/tabs';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { DatePipe, DecimalPipe } from '@angular/common';
import { ApiService } from '../../services/api.service';
import * as pdfjsLib from 'pdfjs-dist';

pdfjsLib.GlobalWorkerOptions.workerSrc = '/assets/pdfjs/pdf.worker.min.mjs';

@Component({
  selector: 'app-report-detail',
  imports: [
    RouterLink,
    DatePipe,
    DecimalPipe,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatTableModule,
    MatChipsModule,
    MatTabsModule,
    MatProgressSpinnerModule,
  ],
  template: `
    @if (report()) {
      <div class="detail-page">
        <div class="detail-header">
          <div>
            <a routerLink="/reports" class="back-link">
              <mat-icon>arrow_back</mat-icon> Lab Reports
            </a>
            <h1>{{ report()!.originalFilename }}</h1>
            <div class="meta">
              @if (report()!.labName) {
                <mat-chip-set><mat-chip>{{ report()!.labName }}</mat-chip></mat-chip-set>
              }
              <span class="date">{{ report()!.reportDate | date:'mediumDate' }}</span>
              <span [class]="'status-' + report()!.processingStatus">
                {{ report()!.processingStatus }}
              </span>
            </div>
          </div>
        </div>

        <mat-tab-group (selectedTabChange)="onTabChange($event.index)">
          <mat-tab label="Readings">
            @if (report()!.readings && report()!.readings.length > 0) {
              <mat-card class="tab-content">
                <mat-card-header>
                  <mat-card-title>Extracted Readings ({{ report()!.readings.length }})</mat-card-title>
                </mat-card-header>
                <mat-card-content>
                  <table mat-table [dataSource]="report()!.readings">
                    <ng-container matColumnDef="biomarker">
                      <th mat-header-cell *matHeaderCellDef>Biomarker</th>
                      <td mat-cell *matCellDef="let r">
                        <a [routerLink]="['/biomarkers', r.biomarkerId]" class="bm-link">
                          {{ r.biomarker?.displayName || r.sourceName }}
                        </a>
                      </td>
                    </ng-container>
                    <ng-container matColumnDef="value">
                      <th mat-header-cell *matHeaderCellDef>Value</th>
                      <td mat-cell *matCellDef="let r">{{ r.value | number:'1.1-4' }}</td>
                    </ng-container>
                    <ng-container matColumnDef="unit">
                      <th mat-header-cell *matHeaderCellDef>Unit</th>
                      <td mat-cell *matCellDef="let r">{{ r.unit || '-' }}</td>
                    </ng-container>
                    <ng-container matColumnDef="range">
                      <th mat-header-cell *matHeaderCellDef>Ref Range</th>
                      <td mat-cell *matCellDef="let r">
                        @if (r.referenceMin !== null || r.referenceMax !== null) {
                          {{ r.referenceMin ?? '?' }} - {{ r.referenceMax ?? '?' }}
                        } @else {
                          -
                        }
                      </td>
                    </ng-container>
                    <ng-container matColumnDef="status">
                      <th mat-header-cell *matHeaderCellDef>Status</th>
                      <td mat-cell *matCellDef="let r">
                        @if (r.referenceMin !== null && r.value < r.referenceMin) {
                          <mat-icon class="status-low">arrow_downward</mat-icon> Low
                        } @else if (r.referenceMax !== null && r.value > r.referenceMax) {
                          <mat-icon class="status-high">arrow_upward</mat-icon> High
                        } @else if (r.referenceMin !== null || r.referenceMax !== null) {
                          <mat-icon class="status-normal">check_circle</mat-icon> Normal
                        }
                      </td>
                    </ng-container>

                    <tr mat-header-row *matHeaderRowDef="columns"></tr>
                    <tr mat-row *matRowDef="let row; columns: columns;"></tr>
                  </table>
                </mat-card-content>
              </mat-card>
            } @else {
              <mat-card class="empty tab-content">
                <mat-icon>info</mat-icon>
                <p>No readings extracted from this report.</p>
              </mat-card>
            }
          </mat-tab>
          <mat-tab label="View PDF">
            <div class="pdf-container tab-content">
              @if (pdfLoading()) {
                <div class="pdf-loading">
                  <mat-spinner diameter="40"></mat-spinner>
                  <p>Loading PDF...</p>
                </div>
              }
              @if (pdfError()) {
                <mat-card class="empty">
                  <mat-icon>error</mat-icon>
                  <p>{{ pdfError() }}</p>
                </mat-card>
              }
              <div #pdfContainer class="pdf-pages"></div>
            </div>
          </mat-tab>
        </mat-tab-group>
      </div>
    } @else {
      <p>Loading...</p>
    }
  `,
  styles: `
    .detail-page { display: flex; flex-direction: column; gap: 24px; }
    .detail-header { display: flex; justify-content: space-between; align-items: flex-start; }
    .back-link {
      display: inline-flex; align-items: center; gap: 4px;
      color: #666; text-decoration: none; font-size: 14px; margin-bottom: 8px;
    }
    h1 { margin: 0; }
    .meta { display: flex; align-items: center; gap: 12px; margin-top: 4px; }
    .date { color: #666; }
    .tab-content { margin-top: 16px; }
    table { width: 100%; }
    .bm-link { color: #3f51b5; text-decoration: none; font-weight: 500; }
    .bm-link:hover { text-decoration: underline; }
    .status-completed { color: #4caf50; }
    .status-processing { color: #ff9800; }
    .status-failed { color: #f44336; }
    .status-pending { color: #999; }
    .status-normal { color: #4caf50; font-size: 16px; width: 16px; height: 16px; vertical-align: middle; }
    .status-high { color: #f44336; font-size: 16px; width: 16px; height: 16px; vertical-align: middle; }
    .status-low { color: #2196f3; font-size: 16px; width: 16px; height: 16px; vertical-align: middle; }
    .empty { padding: 48px; text-align: center; }
    .empty mat-icon { font-size: 48px; width: 48px; height: 48px; color: #ccc; }
    .pdf-container { min-height: 200px; }
    .pdf-loading { display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 48px; }
    .pdf-pages { display: flex; flex-direction: column; align-items: center; gap: 16px; }
    .pdf-pages canvas { max-width: 100%; box-shadow: 0 2px 8px rgba(0,0,0,0.15); }
  `,
})
export class ReportDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private api = inject(ApiService);

  report = signal<any>(null);
  columns = ['biomarker', 'value', 'unit', 'range', 'status'];
  pdfLoading = signal(false);
  pdfError = signal<string | null>(null);
  pdfLoaded = false;

  pdfContainer = viewChild<ElementRef<HTMLDivElement>>('pdfContainer');

  ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.api.getLabReport(id).subscribe({
      next: (data) => this.report.set(data),
    });
  }

  onTabChange(index: number) {
    if (index === 1 && !this.pdfLoaded) {
      this.loadPdf();
    }
  }

  private loadPdf() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.pdfLoading.set(true);
    this.pdfError.set(null);
    this.pdfLoaded = true;

    this.api.getLabReportFile(id).subscribe({
      next: async (blob) => {
        try {
          const arrayBuffer = await blob.arrayBuffer();
          const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
          const container = this.pdfContainer()?.nativeElement;
          if (!container) return;

          for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const viewport = page.getViewport({ scale: 1.5 });
            const canvas = document.createElement('canvas');
            canvas.width = viewport.width;
            canvas.height = viewport.height;
            container.appendChild(canvas);
            await page.render({ canvasContext: canvas.getContext('2d')!, viewport } as any).promise;
          }
          this.pdfLoading.set(false);
        } catch {
          this.pdfLoading.set(false);
          this.pdfError.set('Failed to render PDF.');
        }
      },
      error: () => {
        this.pdfLoading.set(false);
        this.pdfError.set('Could not load the PDF file.');
      },
    });
  }
}
