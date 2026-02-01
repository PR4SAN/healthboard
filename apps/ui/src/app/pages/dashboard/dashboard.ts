import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatListModule } from '@angular/material/list';
import { MatChipsModule } from '@angular/material/chips';
import { MatBadgeModule } from '@angular/material/badge';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { DatePipe, DecimalPipe } from '@angular/common';
import { ApiService } from '../../services/api.service';
import { MergeDialogComponent } from '../biomarkers/merge-dialog';
import { UploadDialogComponent } from '../../shared/upload-dialog';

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
          <mat-card class="stat-card">
            <mat-icon>science</mat-icon>
            <div class="stat-value">{{ summary()!.total_biomarkers }}</div>
            <div class="stat-label">Biomarkers</div>
          </mat-card>
          <mat-card class="stat-card">
            <mat-icon>analytics</mat-icon>
            <div class="stat-value">{{ summary()!.total_readings }}</div>
            <div class="stat-label">Readings</div>
          </mat-card>
          <mat-card class="stat-card">
            <mat-icon>description</mat-icon>
            <div class="stat-value">{{ summary()!.total_reports }}</div>
            <div class="stat-label">Lab Reports</div>
          </mat-card>
          <mat-card class="stat-card" [class.alert]="summary()!.pending_suggestions > 0">
            <mat-icon>merge_type</mat-icon>
            <div class="stat-value">{{ summary()!.pending_suggestions }}</div>
            <div class="stat-label">Merge Suggestions</div>
          </mat-card>
        </div>

        <!-- Quick Actions -->
        <div class="actions">
          <button mat-flat-button color="primary" (click)="openUploadDialog()">
            <mat-icon>upload_file</mat-icon> Upload Report
          </button>
          <a mat-stroked-button routerLink="/biomarkers">
            <mat-icon>science</mat-icon> View Biomarkers
          </a>
        </div>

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

        <!-- Out of Range Alerts -->
        @if (summary()!.out_of_range.length > 0) {
          <mat-card class="section-card">
            <mat-card-header>
              <mat-card-title>
                <mat-icon class="warning-icon">warning</mat-icon>
                Out of Range
              </mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <mat-list>
                @for (item of summary()!.out_of_range; track item.biomarker_id) {
                  <mat-list-item>
                    <a matListItemTitle [routerLink]="['/biomarkers', item.biomarker_id]">
                      {{ item.biomarker_name }}
                    </a>
                    <span matListItemLine>
                      {{ item.value }} {{ item.unit }}
                      (range: {{ item.reference_min }} - {{ item.reference_max }})
                    </span>
                  </mat-list-item>
                }
              </mat-list>
            </mat-card-content>
          </mat-card>
        }

        <!-- Recent Readings -->
        @if (summary()!.recent_readings.length > 0) {
          <mat-card class="section-card">
            <mat-card-header>
              <mat-card-title>Recent Readings</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <mat-list>
                @for (r of summary()!.recent_readings; track $index) {
                  <mat-list-item>
                    <span matListItemTitle>{{ r.biomarker_name }}</span>
                    <span matListItemLine>
                      {{ r.value }} {{ r.unit }} &middot; {{ r.reading_date | date:'mediumDate' }}
                      <mat-icon [class]="'status-' + r.status" class="status-icon">
                        {{ r.status === 'normal' ? 'check_circle' : r.status === 'high' ? 'arrow_upward' : 'arrow_downward' }}
                      </mat-icon>
                    </span>
                  </mat-list-item>
                }
              </mat-list>
            </mat-card-content>
          </mat-card>
        }

        <!-- Categories -->
        @if (summary()!.categories.length > 0) {
          <mat-card class="section-card">
            <mat-card-header>
              <mat-card-title>Categories</mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <div class="categories">
                @for (cat of summary()!.categories; track cat.name) {
                  <mat-chip-set>
                    <mat-chip>{{ cat.name }} ({{ cat.count }})</mat-chip>
                  </mat-chip-set>
                }
              </div>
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
    }
    .summary-cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 16px;
    }
    .stat-card {
      padding: 20px;
      text-align: center;
    }
    .stat-card mat-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
      color: #3f51b5;
    }
    .stat-card.alert mat-icon {
      color: #ff9800;
    }
    .stat-value {
      font-size: 36px;
      font-weight: 700;
      margin: 8px 0;
    }
    .stat-label {
      color: #666;
      font-size: 14px;
    }
    .actions {
      display: flex;
      gap: 12px;
    }
    .section-card {
      padding: 8px;
    }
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
    .warning-icon {
      color: #ff9800;
      vertical-align: middle;
      margin-right: 4px;
    }
    .status-icon {
      font-size: 16px;
      width: 16px;
      height: 16px;
      vertical-align: middle;
      margin-left: 4px;
    }
    .status-normal { color: #4caf50; }
    .status-high { color: #f44336; }
    .status-low { color: #2196f3; }
    .categories {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }
  `,
})
export class DashboardComponent implements OnInit {
  private api = inject(ApiService);
  private dialog = inject(MatDialog);
  summary = signal<any>(null);
  suggestions = signal<any[]>([]);

  ngOnInit() {
    this.api.getDashboardSummary().subscribe({
      next: (data) => this.summary.set(data),
    });
    this.loadSuggestions();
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
