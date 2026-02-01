import { Component, inject, signal, OnInit, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatListModule } from '@angular/material/list';
import { MatChipsModule } from '@angular/material/chips';
import { MatBadgeModule } from '@angular/material/badge';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { DatePipe, DecimalPipe } from '@angular/common';
import { Chart, DoughnutController, ArcElement, Tooltip, Legend } from 'chart.js';
import { ApiService } from '../../services/api.service';
import { MergeDialogComponent } from '../biomarkers/merge-dialog';
import { UploadDialogComponent } from '../../shared/upload-dialog';

Chart.register(DoughnutController, ArcElement, Tooltip, Legend);

@Component({
  selector: 'app-dashboard',
  imports: [
    RouterLink,
    DatePipe,
    DecimalPipe,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatListModule,
    MatChipsModule,
    MatBadgeModule,
    MatDialogModule,
  ],
  template: `
    <div class="dashboard">
      @if (summary()) {
        <!-- Summary Cards -->
        <div class="summary-cards">
          <mat-card class="stat-card biomarkers-card">
            <div class="stat-icon-wrap biomarkers-bg">
              <mat-icon>science</mat-icon>
            </div>
            <div class="stat-value">{{ summary()!.total_biomarkers }}</div>
            <div class="stat-label">Biomarkers</div>
            <a mat-stroked-button routerLink="/biomarkers" class="card-action">
              View Biomarkers
            </a>
          </mat-card>
          <mat-card class="stat-card readings-card">
            <div class="stat-icon-wrap readings-bg">
              <mat-icon>analytics</mat-icon>
            </div>
            <div class="stat-value">{{ summary()!.total_readings }}</div>
            <div class="stat-label">Readings</div>
          </mat-card>
          <mat-card class="stat-card reports-card">
            <div class="stat-icon-wrap reports-bg">
              <mat-icon>description</mat-icon>
            </div>
            <div class="stat-value">{{ summary()!.total_reports }}</div>
            <div class="stat-label">Lab Reports</div>
            <button mat-stroked-button class="card-action" (click)="openUploadDialog()">
              Upload Report
            </button>
          </mat-card>
          <mat-card class="stat-card merge-card" [class.alert]="summary()!.pending_suggestions > 0">
            <div class="stat-icon-wrap merge-bg">
              <mat-icon>merge_type</mat-icon>
            </div>
            <div class="stat-value">{{ summary()!.pending_suggestions }}</div>
            <div class="stat-label">Merge Suggestions</div>
          </mat-card>
        </div>

        <!-- Health Overview: Two-column -->
        <div class="health-overview">
          <!-- Out of Range Bar Chart -->
          <mat-card class="section-card chart-card">
            <mat-card-header>
              <mat-card-title>
                <mat-icon class="warning-icon">warning</mat-icon>
                Out of Range
              </mat-card-title>
            </mat-card-header>
            <mat-card-content>
              @if (summary()!.out_of_range.length > 0) {
                <div class="oor-list">
                  @for (item of summary()!.out_of_range; track item.biomarker_id) {
                    <div class="oor-item">
                      <div class="oor-header">
                        <a [routerLink]="['/biomarkers', item.biomarker_id]" class="oor-name">{{ item.biomarker_name }}</a>
                        <span class="status-chip" [class]="item.value > (item.reference_max ?? Infinity) ? 'status-high' : 'status-low'">
                          {{ item.value > (item.reference_max ?? Infinity) ? 'High' : 'Low' }}
                        </span>
                      </div>
                      <div class="oor-bar-track">
                        <div class="oor-range-band" [style.left.%]="getRangePct(item, 'min')" [style.width.%]="getRangePct(item, 'width')"></div>
                        <div class="oor-value-marker" [style.left.%]="getRangePct(item, 'value')" [class]="item.value > (item.reference_max ?? Infinity) ? 'marker-high' : 'marker-low'"></div>
                      </div>
                      <div class="oor-detail">
                        <span class="oor-value">{{ item.value }} {{ item.unit }}</span>
                        <span class="oor-range">Range: {{ item.reference_min ?? '–' }} – {{ item.reference_max ?? '–' }}</span>
                      </div>
                    </div>
                  }
                </div>
              } @else {
                <div class="all-normal">
                  <mat-icon>check_circle</mat-icon>
                  <span>All readings in range</span>
                </div>
              }
            </mat-card-content>
          </mat-card>

          <!-- Health Snapshot Doughnut -->
          <mat-card class="section-card chart-card">
            <mat-card-header>
              <mat-card-title>
                <mat-icon class="health-icon">favorite</mat-icon>
                Health Snapshot
              </mat-card-title>
            </mat-card-header>
            <mat-card-content>
              @if (summary()!.health_score.total_latest_readings > 0) {
                <div class="chart-container doughnut-container">
                  <canvas #doughnutChart></canvas>
                  <div class="doughnut-center">
                    <span class="doughnut-pct">{{ getHealthPct() }}%</span>
                    <span class="doughnut-label">In Range</span>
                  </div>
                </div>
              } @else {
                <div class="all-normal">
                  <mat-icon>info</mat-icon>
                  <span>No readings yet</span>
                </div>
              }
            </mat-card-content>
          </mat-card>
        </div>

        <!-- Recent Activity -->
        @if (summary()!.recent_readings.length > 0) {
          <mat-card class="section-card">
            <mat-card-header>
              <mat-card-title>Recent Activity</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <div class="activity-table">
                <div class="activity-header">
                  <span>Biomarker</span>
                  <span>Value</span>
                  <span>Date</span>
                  <span>Status</span>
                </div>
                @for (r of summary()!.recent_readings.slice(0, 5); track $index) {
                  <div class="activity-row">
                    <a [routerLink]="['/biomarkers', r.biomarker_id]" class="activity-name">{{ r.biomarker_name }}</a>
                    <span class="activity-value">{{ r.value }} {{ r.unit }}</span>
                    <span class="activity-date">{{ r.reading_date | date:'mediumDate' }}</span>
                    <span class="status-chip" [class]="'status-' + r.status">
                      {{ r.status === 'normal' ? 'Normal' : r.status === 'high' ? 'High' : 'Low' }}
                    </span>
                  </div>
                }
              </div>
              <a routerLink="/biomarkers" class="view-all-link">View All Biomarkers →</a>
            </mat-card-content>
          </mat-card>
        }

        <!-- Pending Merge Suggestions -->
        @if (suggestions().length > 0) {
          <mat-card class="section-card suggestions-card">
            <mat-card-header>
              <mat-card-title>
                <mat-icon class="merge-icon">merge_type</mat-icon>
                Pending Merge Suggestions ({{ suggestions().length }})
              </mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <mat-list>
                @for (s of suggestions(); track s.id) {
                  <mat-list-item class="suggestion-item">
                    <span matListItemTitle>
                      "{{ s.biomarker_1.display_name }}" and "{{ s.biomarker_2.display_name }}"
                    </span>
                    <span matListItemLine>
                      Similarity: {{ s.similarity_score | number:'1.0-0' }}%
                    </span>
                    <div matListItemMeta class="suggestion-actions">
                      <button mat-flat-button color="primary" (click)="mergeSuggestion(s)">
                        <mat-icon>merge_type</mat-icon> Merge
                      </button>
                      <button mat-stroked-button (click)="dismissSuggestion(s.id)">
                        Dismiss
                      </button>
                    </div>
                  </mat-list-item>
                }
              </mat-list>
            </mat-card-content>
          </mat-card>
        }
      } @else {
        <p>Loading dashboard...</p>
      }
    </div>
  `,
  styles: `
    .dashboard {
      display: flex;
      flex-direction: column;
      gap: 24px;
      max-width: 1200px;
      margin: 0 auto;
    }
    .summary-cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 16px;
    }
    .stat-card {
      padding: 24px;
      text-align: center;
      border-radius: 16px;
      box-shadow: 0 2px 12px rgba(0,0,0,0.08);
      transition: transform 0.15s, box-shadow 0.15s;
    }
    .stat-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 20px rgba(0,0,0,0.12);
    }
    .stat-icon-wrap {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 48px;
      height: 48px;
      border-radius: 12px;
      margin-bottom: 12px;
    }
    .stat-icon-wrap mat-icon {
      font-size: 28px;
      width: 28px;
      height: 28px;
      color: #fff;
    }
    .biomarkers-bg { background: linear-gradient(135deg, #667eea, #764ba2); }
    .readings-bg { background: linear-gradient(135deg, #43e97b, #38f9d7); }
    .readings-bg mat-icon { color: #1a5c3a; }
    .reports-bg { background: linear-gradient(135deg, #f093fb, #f5576c); }
    .merge-bg { background: linear-gradient(135deg, #ffecd2, #fcb69f); }
    .merge-bg mat-icon { color: #8b4513; }
    .stat-card.alert { border: 2px solid #ff9800; }
    .stat-value {
      font-size: 36px;
      font-weight: 700;
      margin: 4px 0;
    }
    .stat-label {
      color: #888;
      font-size: 13px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .card-action {
      margin-top: 12px;
      font-size: 12px;
    }

    /* Health Overview two-column */
    .health-overview {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
    }
    @media (max-width: 768px) {
      .health-overview {
        grid-template-columns: 1fr;
      }
    }

    .section-card {
      padding: 8px;
      border-radius: 16px;
      box-shadow: 0 2px 12px rgba(0,0,0,0.06);
    }
    .chart-card {
      min-height: 280px;
    }
    .chart-container {
      position: relative;
    }
    .doughnut-container {
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .doughnut-center {
      position: absolute;
      display: flex;
      flex-direction: column;
      align-items: center;
    }
    .doughnut-pct {
      font-size: 32px;
      font-weight: 700;
      color: #333;
    }
    .doughnut-label {
      font-size: 12px;
      color: #888;
      text-transform: uppercase;
    }
    .all-normal {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      height: 200px;
      gap: 12px;
      color: #4caf50;
    }
    .all-normal mat-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
    }
    .all-normal span {
      font-size: 16px;
      font-weight: 500;
    }
    .warning-icon { color: #ff9800; vertical-align: middle; margin-right: 4px; }
    .health-icon { color: #f44336; vertical-align: middle; margin-right: 4px; }

    /* Activity table */
    .activity-table {
      display: grid;
      grid-template-columns: 2fr 1fr 1fr auto;
      gap: 0;
      font-size: 14px;
    }
    .activity-header {
      display: contents;
    }
    .activity-header span {
      padding: 8px 12px;
      font-weight: 600;
      color: #888;
      font-size: 12px;
      text-transform: uppercase;
      border-bottom: 1px solid #eee;
    }
    .activity-row {
      display: contents;
    }
    .activity-row > * {
      padding: 10px 12px;
      border-bottom: 1px solid #f5f5f5;
      display: flex;
      align-items: center;
    }
    .activity-name {
      color: #3f51b5;
      text-decoration: none;
      font-weight: 500;
    }
    .activity-name:hover { text-decoration: underline; }
    .activity-value { color: #333; }
    .activity-date { color: #888; }
    .status-chip {
      display: inline-block;
      padding: 2px 10px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 600;
      text-align: center;
    }
    .status-normal { background: #e8f5e9; color: #2e7d32; }
    .status-high { background: #fbe9e7; color: #c62828; }
    .status-low { background: #e3f2fd; color: #1565c0; }

    /* Out of Range list */
    .oor-list {
      display: flex;
      flex-direction: column;
    }
    .oor-item {
      padding: 12px 0;
      border-bottom: 1px solid #f0f0f0;
    }
    .oor-item:last-child { border-bottom: none; }
    .oor-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 6px;
    }
    .oor-name {
      color: #3f51b5;
      text-decoration: none;
      font-weight: 500;
      font-size: 14px;
    }
    .oor-name:hover { text-decoration: underline; }
    .oor-bar-track {
      position: relative;
      height: 8px;
      background: #eee;
      border-radius: 4px;
      margin-bottom: 6px;
    }
    .oor-range-band {
      position: absolute;
      top: 0;
      height: 100%;
      background: rgba(76, 175, 80, 0.25);
      border-radius: 4px;
    }
    .oor-value-marker {
      position: absolute;
      top: 50%;
      width: 12px;
      height: 12px;
      border-radius: 50%;
      transform: translate(-50%, -50%);
      border: 2px solid #fff;
      box-shadow: 0 1px 3px rgba(0,0,0,0.3);
    }
    .marker-high { background: #f44336; }
    .marker-low { background: #2196f3; }
    .oor-detail {
      display: flex;
      justify-content: space-between;
      font-size: 12px;
      color: #666;
    }
    .oor-value { font-weight: 600; color: #333; }

    .view-all-link {
      display: block;
      text-align: right;
      margin-top: 12px;
      color: #3f51b5;
      text-decoration: none;
      font-size: 14px;
      font-weight: 500;
    }
    .view-all-link:hover { text-decoration: underline; }

    /* Suggestions */
    .suggestions-card {
      border-left: 4px solid #ff9800;
    }
    .merge-icon {
      color: #ff9800;
      vertical-align: middle;
      margin-right: 4px;
    }
    .suggestion-item {
      height: auto !important;
      padding: 8px 0;
    }
    .suggestion-actions {
      display: flex;
      gap: 8px;
    }
  `,
})
export class DashboardComponent implements OnInit, AfterViewInit {
  protected Infinity = Infinity;
  private api = inject(ApiService);
  private dialog = inject(MatDialog);
  summary = signal<any>(null);
  suggestions = signal<any[]>([]);
  private chartsRendered = false;

  @ViewChild('doughnutChart') doughnutChartRef!: ElementRef<HTMLCanvasElement>;

  ngOnInit() {
    this.api.getDashboardSummary().subscribe({
      next: (data) => {
        this.summary.set(data);
        setTimeout(() => this.renderCharts(), 0);
      },
    });
    this.loadSuggestions();
  }

  ngAfterViewInit() {
    if (this.summary()) {
      this.renderCharts();
    }
  }

  getHealthPct(): number {
    const hs = this.summary()?.health_score;
    if (!hs || hs.total_latest_readings === 0) return 0;
    return Math.round((hs.normal_count / hs.total_latest_readings) * 100);
  }

  private renderCharts() {
    if (this.chartsRendered) return;
    this.chartsRendered = true;
    this.renderDoughnut();
  }

  private renderDoughnut() {
    const canvas = this.doughnutChartRef?.nativeElement;
    const hs = this.summary()?.health_score;
    if (!canvas || !hs || hs.total_latest_readings === 0) return;

    new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: ['In Range', 'Out of Range'],
        datasets: [{
          data: [hs.normal_count, hs.out_of_range_count],
          backgroundColor: ['#4caf50', '#f44336'],
          borderWidth: 0,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '70%',
        plugins: {
          legend: { position: 'bottom' },
        },
      },
    });
  }

  getRangePct(item: any, part: 'min' | 'width' | 'value'): number {
    const refMin = item.reference_min ?? 0;
    const refMax = item.reference_max ?? item.value;
    const scaleMax = Math.max(item.value, refMax) * 1.3;
    if (scaleMax === 0) return 0;
    switch (part) {
      case 'min': return (refMin / scaleMax) * 100;
      case 'width': return ((refMax - refMin) / scaleMax) * 100;
      case 'value': return (item.value / scaleMax) * 100;
    }
  }

  loadSuggestions() {
    this.api.getSuggestions().subscribe({
      next: (data) => this.suggestions.set(data),
    });
  }

  mergeSuggestion(suggestion: any) {
    const biomarkers = [
      { id: suggestion.biomarker_1.id, display_name: suggestion.biomarker_1.display_name, reading_count: 0 },
      { id: suggestion.biomarker_2.id, display_name: suggestion.biomarker_2.display_name, reading_count: 0 },
    ];
    const dialogRef = this.dialog.open(MergeDialogComponent, {
      width: '500px',
      data: { biomarkers },
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.loadSuggestions();
        this.api.getDashboardSummary().subscribe({
          next: (data) => this.summary.set(data),
        });
      }
    });
  }

  openUploadDialog() {
    const dialogRef = this.dialog.open(UploadDialogComponent, { width: '700px' });
    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        this.api.getDashboardSummary().subscribe({
          next: (data) => this.summary.set(data),
        });
        this.loadSuggestions();
      }
    });
  }

  dismissSuggestion(id: number) {
    this.api.dismissSuggestion(id).subscribe({
      next: () => this.loadSuggestions(),
    });
  }
}
