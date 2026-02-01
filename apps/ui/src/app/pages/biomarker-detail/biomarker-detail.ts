import { Component, inject, signal, ElementRef, viewChild, OnInit, OnDestroy, effect } from '@angular/core';
import { Chart, LineController, LineElement, PointElement, LinearScale, CategoryScale, Filler, Tooltip, Legend } from 'chart.js';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { DatePipe, DecimalPipe } from '@angular/common';
import { ApiService } from '../../services/api.service';
import { AddReadingDialogComponent } from './add-reading-dialog';

@Component({
  selector: 'app-biomarker-detail',
  imports: [
    RouterLink,
    FormsModule,
    DatePipe,
    DecimalPipe,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatTableModule,
    MatChipsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
  ],
  template: `
    @if (data()) {
      <div class="detail-page">
        <!-- Header -->
        <div class="detail-header">
          <div>
            <a routerLink="/biomarkers" class="back-link">
              <mat-icon>arrow_back</mat-icon> Biomarkers
            </a>
            @if (editing()) {
              <mat-form-field appearance="outline" class="edit-field">
                <mat-label>Display Name</mat-label>
                <input matInput [(ngModel)]="editName" />
              </mat-form-field>
              <mat-form-field appearance="outline" class="edit-field">
                <mat-label>Category</mat-label>
                <input matInput [(ngModel)]="editCategory" />
              </mat-form-field>
              <mat-form-field appearance="outline" class="edit-field">
                <mat-label>Description</mat-label>
                <input matInput [(ngModel)]="editDescription" />
              </mat-form-field>
              <div class="edit-actions">
                <button mat-flat-button color="primary" (click)="saveEdit()">Save</button>
                <button mat-stroked-button (click)="cancelEdit()">Cancel</button>
              </div>
            } @else {
              <h1>
                {{ data()!.biomarker.display_name }}
                <button mat-icon-button (click)="startEdit()">
                  <mat-icon>edit</mat-icon>
                </button>
              </h1>
              <div class="meta">
                @if (data()!.biomarker.category) {
                  <mat-chip-set><mat-chip>{{ data()!.biomarker.category }}</mat-chip></mat-chip-set>
                }
                @if (data()!.biomarker.unit) {
                  <span class="unit">{{ data()!.biomarker.unit }}</span>
                }
              </div>
              @if (data()!.biomarker.description) {
                <p class="description">{{ data()!.biomarker.description }}</p>
              }
            }
          </div>
          <button mat-flat-button color="primary" (click)="openAddReading()">
            <mat-icon>add</mat-icon> Add Reading
          </button>
        </div>

        <!-- Stats Cards -->
        @if (data()!.stats.total_readings > 0) {
          <div class="stats-grid">
            <mat-card class="stat-card">
              <div class="stat-label">Latest</div>
              <div class="stat-value">{{ data()!.stats.latest_value | number:'1.1-2' }}</div>
            </mat-card>
            @if (data()!.stats.change_percent !== null) {
              <mat-card class="stat-card">
                <div class="stat-label">Change</div>
                <div class="stat-value" [class.positive]="data()!.stats.change_percent! > 0" [class.negative]="data()!.stats.change_percent! < 0">
                  {{ data()!.stats.change_percent! > 0 ? '+' : '' }}{{ data()!.stats.change_percent | number:'1.1-1' }}%
                </div>
              </mat-card>
            }
            <mat-card class="stat-card">
              <div class="stat-label">Average</div>
              <div class="stat-value">{{ data()!.stats.avg_value | number:'1.1-2' }}</div>
            </mat-card>
            <mat-card class="stat-card">
              <div class="stat-label">Range</div>
              <div class="stat-value">{{ data()!.stats.min_value | number:'1.1-2' }} - {{ data()!.stats.max_value | number:'1.1-2' }}</div>
            </mat-card>
            <mat-card class="stat-card">
              <div class="stat-label">Total Readings</div>
              <div class="stat-value">{{ data()!.stats.total_readings }}</div>
            </mat-card>
          </div>
        }

        <!-- Chart -->
        @if (data()!.readings.length > 1) {
          <mat-card class="chart-card">
            <mat-card-header>
              <mat-card-title>Trend</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <div class="chart-container">
                <canvas #chartCanvas></canvas>
              </div>
            </mat-card-content>
          </mat-card>
        }

        <!-- Readings Table -->
        <mat-card>
          <mat-card-header>
            <mat-card-title>Readings History</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <table mat-table [dataSource]="data()!.readings">
              <ng-container matColumnDef="date">
                <th mat-header-cell *matHeaderCellDef>Date</th>
                <td mat-cell *matCellDef="let r">{{ r.reading_date | date:'mediumDate' }}</td>
              </ng-container>
              <ng-container matColumnDef="value">
                <th mat-header-cell *matHeaderCellDef>Value</th>
                <td mat-cell *matCellDef="let r">{{ r.value | number:'1.1-4' }}</td>
              </ng-container>
              <ng-container matColumnDef="unit">
                <th mat-header-cell *matHeaderCellDef>Unit</th>
                <td mat-cell *matCellDef="let r">{{ r.unit || data()!.biomarker.unit || '-' }}</td>
              </ng-container>
              <ng-container matColumnDef="range">
                <th mat-header-cell *matHeaderCellDef>Ref Range</th>
                <td mat-cell *matCellDef="let r">
                  @if (r.reference_min !== null || r.reference_max !== null) {
                    {{ r.reference_min ?? '?' }} - {{ r.reference_max ?? '?' }}
                  } @else {
                    -
                  }
                </td>
              </ng-container>
              <ng-container matColumnDef="status">
                <th mat-header-cell *matHeaderCellDef>Status</th>
                <td mat-cell *matCellDef="let r">
                  @if (r.reference_min !== null && r.value < r.reference_min) {
                    <mat-icon class="status-low">arrow_downward</mat-icon> Low
                  } @else if (r.reference_max !== null && r.value > r.reference_max) {
                    <mat-icon class="status-high">arrow_upward</mat-icon> High
                  } @else if (r.reference_min !== null || r.reference_max !== null) {
                    <mat-icon class="status-normal">check_circle</mat-icon> Normal
                  }
                </td>
              </ng-container>
              <ng-container matColumnDef="source">
                <th mat-header-cell *matHeaderCellDef>Source</th>
                <td mat-cell *matCellDef="let r">{{ r.source_name || 'Manual' }}</td>
              </ng-container>
              <ng-container matColumnDef="actions">
                <th mat-header-cell *matHeaderCellDef></th>
                <td mat-cell *matCellDef="let r">
                  <button mat-icon-button (click)="deleteReading(r.id)">
                    <mat-icon>delete</mat-icon>
                  </button>
                </td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="readingColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: readingColumns;"></tr>
            </table>
          </mat-card-content>
        </mat-card>
      </div>
    } @else {
      <p>Loading...</p>
    }
  `,
  styles: `
    .detail-page {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }
    .detail-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
    }
    .back-link {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      color: #666;
      text-decoration: none;
      font-size: 14px;
      margin-bottom: 8px;
    }
    h1 {
      margin: 0;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .meta {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-top: 4px;
    }
    .unit {
      color: #666;
    }
    .description {
      color: #666;
      margin-top: 8px;
    }
    .edit-field {
      width: 100%;
      margin-bottom: 4px;
    }
    .edit-actions {
      display: flex;
      gap: 8px;
      margin-top: 8px;
    }
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
      gap: 12px;
    }
    .stat-card {
      padding: 16px;
      text-align: center;
    }
    .stat-label {
      font-size: 12px;
      color: #666;
      text-transform: uppercase;
    }
    .stat-value {
      font-size: 24px;
      font-weight: 700;
      margin-top: 4px;
    }
    .positive { color: #f44336; }
    .negative { color: #4caf50; }
    .chart-container {
      position: relative;
      height: 300px;
      width: 100%;
    }
    table { width: 100%; }
    .status-normal { color: #4caf50; font-size: 16px; width: 16px; height: 16px; vertical-align: middle; }
    .status-high { color: #f44336; font-size: 16px; width: 16px; height: 16px; vertical-align: middle; }
    .status-low { color: #2196f3; font-size: 16px; width: 16px; height: 16px; vertical-align: middle; }
  `,
})
export class BiomarkerDetailComponent implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private api = inject(ApiService);
  private dialog = inject(MatDialog);
  private chart: Chart | null = null;

  chartCanvas = viewChild<ElementRef>('chartCanvas');
  data = signal<any>(null);
  readingColumns = ['date', 'value', 'unit', 'range', 'status', 'source', 'actions'];

  editing = signal(false);
  editName = '';
  editCategory = '';
  editDescription = '';

  constructor() {
    Chart.register(LineController, LineElement, PointElement, LinearScale, CategoryScale, Filler, Tooltip, Legend);
  }

  ngOnInit() {
    this.loadData();
  }

  ngOnDestroy() {
    this.chart?.destroy();
  }

  loadData() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.api.getBiomarker(id).subscribe({
      next: (d) => {
        this.data.set(d);
        setTimeout(() => this.drawChart(), 100);
      },
    });
  }

  startEdit() {
    const bm = this.data()!.biomarker;
    this.editName = bm.display_name;
    this.editCategory = bm.category || '';
    this.editDescription = bm.description || '';
    this.editing.set(true);
  }

  cancelEdit() {
    this.editing.set(false);
  }

  saveEdit() {
    const id = this.data()!.biomarker.id;
    this.api.updateBiomarker(id, {
      displayName: this.editName,
      category: this.editCategory,
      description: this.editDescription,
    }).subscribe({
      next: () => {
        this.editing.set(false);
        this.loadData();
      },
    });
  }

  drawChart() {
    const canvas = this.chartCanvas()?.nativeElement as HTMLCanvasElement;
    if (!canvas || !this.data()?.readings?.length) return;

    this.chart?.destroy();

    const readings = [...this.data()!.readings].reverse();
    const labels = readings.map((r: any) =>
      new Date(r.reading_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: '2-digit' })
    );
    const values = readings.map((r: any) => r.value);
    const unit = this.data()!.biomarker.unit || '';

    const refMin = readings[0]?.reference_min;
    const refMax = readings[0]?.reference_max;

    const datasets: any[] = [
      {
        label: this.data()!.biomarker.display_name,
        data: values,
        borderColor: '#3f51b5',
        backgroundColor: '#3f51b5',
        pointRadius: 4,
        pointHoverRadius: 6,
        tension: 0.3,
        order: 1,
      },
    ];

    if (refMin != null && refMax != null) {
      datasets.push(
        {
          label: 'Ref Max',
          data: readings.map(() => refMax),
          borderColor: 'transparent',
          backgroundColor: 'rgba(76, 175, 80, 0.1)',
          pointRadius: 0,
          fill: '+1',
          order: 2,
        },
        {
          label: 'Ref Min',
          data: readings.map(() => refMin),
          borderColor: 'transparent',
          pointRadius: 0,
          fill: false,
          order: 2,
        },
      );
    }

    const allValues = [...values, ...(refMin != null ? [refMin] : []), ...(refMax != null ? [refMax] : [])];
    const dataMin = Math.min(...allValues);
    const dataMax = Math.max(...allValues);
    const padding = (dataMax - dataMin) * 0.1 || 1;

    this.chart = new Chart(canvas, {
      type: 'line',
      data: { labels, datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              title: (items) => items[0]?.label || '',
              label: (item) => {
                if (item.datasetIndex !== 0) return '';
                const val = item.parsed.y!;
                let text = `${val} ${unit}`;
                if (refMin != null && refMax != null) {
                  text += val < refMin! ? ' (Low)' : val > refMax! ? ' (High)' : ' (Normal)';
                }
                return text;
              },
            },
            filter: (item) => item.datasetIndex === 0,
          },
        },
        scales: {
          y: {
            min: dataMin - padding,
            max: dataMax + padding,
            grid: { color: '#e0e0e0' },
          },
          x: {
            grid: { display: false },
          },
        },
      },
    });
  }

  openAddReading() {
    const dialogRef = this.dialog.open(AddReadingDialogComponent, {
      width: '400px',
      data: { biomarkerId: this.data()!.biomarker.id, unit: this.data()!.biomarker.unit },
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (result) this.loadData();
    });
  }

  deleteReading(id: number) {
    if (confirm('Delete this reading?')) {
      this.api.deleteReading(id).subscribe({
        next: () => this.loadData(),
      });
    }
  }
}
